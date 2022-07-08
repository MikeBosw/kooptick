package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Maps;
import com.google.common.collect.Streams;
import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.worthworth.scaffold.common.http.Http;
import com.worthworth.scaffold.common.http.Http.HttpRequestDetails;
import com.worthworth.scaffold.common.http.server.Verb;
import com.worthworth.scaffold.common.json.ImmutableJsonArray;
import com.worthworth.scaffold.common.json.Json;
import com.worthworth.scaffold.common.time.WallClock;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.ws.rs.core.MediaType;

@Singleton
class StripeHttp {
  private static final FluentLogger logger = forEnclosingClass();

  private final WallClock clock;
  private final HttpClient client;
  private final Keychain keychain;
  private final AdminAlertSender alerts;
  private final ConcurrentMap<UUID, AtomicLong> failuresByKooptianId;
  private final RateLimiter rateLimit;
  private final AtomicReference<Duration> backoff = new AtomicReference<>(Duration.ZERO);

  @Inject
  StripeHttp(WallClock clock, HttpClient client, Keychain keychain, AdminAlertSender alerts) {
    this.client = client;
    this.keychain = keychain;
    this.alerts = alerts;
    this.clock = clock;
    failuresByKooptianId = Maps.newConcurrentMap();
    this.rateLimit = RateLimiter.create(5);
  }

  private static Duration increaseBackoff(Duration duration) {
    return duration.isZero() ? Duration.ofSeconds(1) : duration.multipliedBy(2);
  }

  private static String toBody(ImmutableList<Param> params) {
    return params.stream()
        .map(
            p ->
                "%s=%s"
                    .formatted(
                        URLEncoder.encode(p.key(), StandardCharsets.UTF_8),
                        URLEncoder.encode(p.value(), StandardCharsets.UTF_8)))
        .collect(Collectors.joining("&"));
  }

  /**
   * Creates a customer for the given Kooptian if none exists. Otherwise, returns the current one.
   */
  StripeCustomer createCustomerIfAbsent(Kooptian kooptian) {
    Optional<StripeCustomer> existingPriorToCreation = getCustomer(kooptian);
    if (existingPriorToCreation.isPresent()) {
      // During normal operations this shouldn't happen, but in the dev environment, it will. The
      // reason being, we create mb@kooptick.com and ms@kooptick.com in the dev DB without their
      // Stripe customer ids.
      return existingPriorToCreation.get();
    }
    /*
     * Per https://stripe.com/docs/api/idempotent_requests?lang=curl:
     *
     * Stripe's idempotency works by saving the resulting status code and body of the first request
     * made for any given idempotency key, regardless of whether it succeeded or failed. Subsequent
     * requests with the same key return the same result, including 500 errors.
     *
     * Results are only saved if an API endpoint started executing. If incoming parameters failed
     * validation, or the request conflicted with another that was executing concurrently, no
     * idempotent result is saved because no API endpoint began execution. It is safe to retry these
     * requests.
     */
    String idempotencyKey =
        "create-customer-%s-%s"
            .formatted(
                kooptian.id(),
                failuresByKooptianId
                    .computeIfAbsent(
                        kooptian.id(), (id) -> new AtomicLong(clock.rightNow().toEpochMilli()))
                    .get());
    String body =
        toBody(
            ImmutableList.of(
                new Param("email", kooptian.username()),
                new Param("metadata[kooptian_id]", kooptian.id().toString())));
    HttpRequest request =
        request(Verb.POST)
            .header("Idempotency-Key", idempotencyKey)
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .uri(URI.create("https://api.stripe.com/v1/customers"))
            .build();
    HttpResponse<String> response = doWithRetry(request, kooptian);
    String json = response.body();
    String id = Json.parseImmutable(json).getAsJsonObject().get("id").getAsString();
    logger.atInfo().log(
        "successfully created customer %s for %s, %s, result: %s", id, kooptian, response, json);
    return new StripeCustomer(id);
  }

  Optional<StripeCustomer> getCustomer(Kooptian kooptian) {
    HttpRequest request =
        request(Verb.GET)
            .GET()
            .uri(
                URI.create(
                    "https://api.stripe.com/v1/customers/search?query=%s"
                        .formatted(
                            URLEncoder.encode(
                                "metadata[\"kooptian_id\"]:\"%s\"".formatted(kooptian.id()),
                                StandardCharsets.UTF_8))))
            .build();
    HttpResponse<String> response = getResponse(kooptian, request);
    ImmutableJsonArray customers =
        Json.parseImmutable(response.body())
            .getAsImmutableJsonObject()
            .get("data")
            .getAsImmutableJsonArray();
    if (customers.getAsJsonArray().size() > 1) {
      Alerts.builder()
          .affecting(kooptian)
          .about(StripeAlerts.DUPLICATE_STRIPE_CUSTOMERS)
          .saying("multiple customers created in Stripe for this Kooptian")
          .withDebugInfo(customers.toString())
          .send(alerts);
    }
    return Streams.stream(customers)
        .map(data -> new StripeCustomer(data.getAsJsonObject().get("id").getAsString()))
        .sorted()
        .findFirst();
  }

  private HttpRequest.Builder request(Verb verb) {
    return Http.withBasicAuth(keychain.getKey(KeyUsage.STRIPE_API).toString(), "")
        .header(
            "Content-Type",
            switch (verb) {
              case GET -> MediaType.APPLICATION_JSON;
              case POST -> MediaType.APPLICATION_FORM_URLENCODED;
            })
        .timeout(Duration.ofSeconds(30));
  }

  private HttpResponse<String> doWithRetry(HttpRequest request, Kooptian kooptian) {
    HttpResponse<String> response;
    try {
      response = getResponse(kooptian, request);
    } catch (StripeHttpException e) {
      logger.atSevere().withCause(e).log("first attempt to create customer failed, retrying once");
      try {
        Thread.sleep(1000);
        // retry is supposedly safe thanks to idempotency key, that is, we supposedly won't
        // double-create a customer by doing this.
        response = getResponse(kooptian, request);
      } catch (StripeHttpException e2) {
        failuresByKooptianId.get(kooptian.id()).incrementAndGet();
        throw e2;
      } catch (InterruptedException ex) {
        throw new RuntimeException(ex);
      }
    }
    return response;
  }

  private HttpResponse<String> getResponse(Kooptian kooptian, HttpRequest request) {
    try {
      Thread.sleep(backoff.get().toMillis());
      HttpResponse<String> response = getResponseWithoutBackoff(kooptian, request);
      backoff.set(Duration.ZERO);
      return response;
    } catch (RuntimeException e) {
      backoff.updateAndGet(StripeHttp::increaseBackoff);
      throw e;
    } catch (InterruptedException e) {
      throw new RuntimeException(e);
    }
  }

  private HttpResponse<String> getResponseWithoutBackoff(Kooptian kooptian, HttpRequest request) {
    HttpResponse<String> response;
    try {
      this.rateLimit.acquire();
      response = client.send(request, HttpResponse.BodyHandlers.ofString());
    } catch (IOException e) {
      HttpRequestDetails details = HttpRequestDetails.from(request);
      logger.atSevere().log("failed request with id=%s: %s", details.hashCode(), details);
      throw new RuntimeException(
          "error from Stripe for req id=%s, status=%s, headers=%s, data:\n%s", e);
    } catch (InterruptedException e) {
      throw new RuntimeException(
          "aborted Stripe query for customer corresponding to %s because process is shutting down"
              .formatted(kooptian));
    }
    if (response.statusCode() >= 400) {
      HttpRequestDetails details = HttpRequestDetails.from(request);
      logger.atSevere().log("failed request with id=%s: %s", details.hashCode(), details);
      throw new StripeHttpException(
          kooptian,
          response.statusCode(),
          "error from Stripe for req id=%s, status=%s, headers=%s, data:\n%s"
              .formatted(
                  details.hashCode(), response.statusCode(), response.headers(), response.body()));
    }
    return response;
  }

  public static final class StripeHttpException extends RuntimeException {
    private final Kooptian kooptian;
    private final int statusCode;

    public StripeHttpException(Kooptian kooptian, int statusCode, String detail) {
      super(detail);
      this.kooptian = kooptian;
      this.statusCode = statusCode;
    }

    @Override
    public String toString() {
      return "StripeHttpException{kooptian=%s, statusCode=%d, detail=%s}"
          .formatted(kooptian.username(), statusCode, this.getMessage());
    }
  }

  private record Param(String key, String value) {}
}
