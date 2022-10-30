package com.kooptick.jooptick.ignite.stripe;

import static com.google.api.client.util.Preconditions.checkArgument;
import static com.google.api.client.util.Preconditions.checkState;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.annotations.VisibleForTesting;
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
import com.kooptick.jooptick.entity.stripe.StripeCheckoutSession;
import com.kooptick.jooptick.entity.stripe.StripeCheckoutSessionBuilder;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.entity.subscription.KooptianSubscriptionTier;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;
import com.loopathena.scaffold.common.http.Http;
import com.loopathena.scaffold.common.http.Http.HttpRequestDetails;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.json.ImmutableJsonArray;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.checkout.SessionCreateParams;
import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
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
  private static final Var<String> KT_DOMAIN =
      Flags.env("KT_DOMAIN").value("https://www.kooptick.com");
  private static final Var<String> STRIPE_PRICE_ID_STARTER =
      Flags.env("JT_STRIPE_PRICE_ID_STARTER").value("");
  private static final Var<String> STRIPE_PRICE_ID_PRO =
      Flags.env("JT_STRIPE_PRICE_ID_PRO").value("");

  private final WallClock clock;
  private final HttpClient client;
  private final Keychain keychain;
  private final AdminAlertSender alerts;
  /** Solely for testing purposes. Lets us mock out the part where we talk to the internet. */
  private final StripeHttpCmdRunner runner;

  /** Used to generate idempotency keys ingested by Stripe. */
  private final ConcurrentMap<UUID, AtomicLong> failuresByKooptianId;

  private final RateLimiter rateLimitNormal;
  private final RateLimiter rateLimitSearch;
  private final AtomicReference<Duration> backoff = new AtomicReference<>(Duration.ZERO);

  @Inject
  StripeHttp(
      Env env,
      WallClock clock,
      HttpClient client,
      Keychain keychain,
      AdminAlertSender alerts,
      StripeHttpCmdRunner runner) {
    this.client = client;
    this.keychain = keychain;
    this.alerts = alerts;
    this.clock = clock;
    this.runner = runner;
    this.rateLimitNormal = RateLimiter.create(env == Env.PROD ? 50 : 12);
    this.rateLimitSearch = RateLimiter.create(10);
    failuresByKooptianId = Maps.newConcurrentMap();
    // per Stripe, the rate limit is 100 per second for prod and 25 for dev, except for search API
    // endpoints, which are 20 per second in both environments.
    if (STRIPE_PRICE_ID_STARTER.get().isBlank() || STRIPE_PRICE_ID_PRO.get().isBlank()) {
      Alerts.builder()
          .affectingSomeone()
          .about("StripeHttp constructor detected missing env var for Stripe price id")
          .saying(
              "blank STRIPE_PRICE_ID_STARTER or STRIPE_PRICE_ID_PRO env var, "
                  + "will not be able to create checkout sessions")
          .send(alerts);
    }
  }

  private static Duration increaseBackoff(Duration duration) {
    return duration.toMillis() <= 0 ? Duration.ofSeconds(1) : duration.multipliedBy(2);
  }

  private static Duration decreaseBackoff(Duration duration) {
    return duration.toMillis() >= 2000 ? duration.dividedBy(2) : Duration.ZERO;
  }

  private static String toBodyData(ImmutableList<Param> params) {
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
        toBodyData(
            ImmutableList.of(
                new Param("email", kooptian.username()),
                new Param("metadata[kooptian_id]", kooptian.id().toString())));
    HttpRequest request =
        request(Verb.POST)
            .header("Idempotency-Key", idempotencyKey)
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .uri(URI.create("https://api.stripe.com/v1/customers"))
            .build();
    HttpResponse<String> response =
        getResponse(new ManualHttpCmd(kooptian, request), rateLimitNormal, 2);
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
    HttpResponse<String> response =
        getResponse(new ManualHttpCmd(kooptian, request), rateLimitSearch, 2);
    ImmutableJsonArray customers =
        Json.parseImmutable(response.body())
            .getAsImmutableJsonObject()
            .get("data")
            .getAsImmutableJsonArray();
    if (customers.getAsJsonArray().size() > 1) {
      Alerts.builder()
          .affecting(kooptian)
          .about(StripeAlerts.DUPLICATE_STRIPE_CUSTOMERS)
          .saying("multiple customers created in Stripe for same Kooptian")
          .withDebugInfo(customers.toString())
          .send(alerts);
    }
    return Streams.stream(customers)
        .map(data -> new StripeCustomer(data.getAsJsonObject().get("id").getAsString()))
        .sorted()
        .findFirst();
  }

  /**
   * Creates a Stripe checkout session for this Kooptian. Must already have a Stripe customer id.
   * What happens if there's an existing Stripe checkout session for the customer? Does this fail?
   *
   * @throws IllegalArgumentException if the Kooptian has no Stripe customer id.
   */
  StripeCheckoutSession createCheckoutSession(Kooptian kooptian, KooptianSubscriptionTier tier) {
    checkArgument(
        kooptian.stripeCustomer().isPresent(),
        "cannot create checkout session for Kooptian lacking customer id: %s",
        kooptian.username());
    checkState(
        !STRIPE_PRICE_ID_STARTER.get().isBlank(), "%s not defined", STRIPE_PRICE_ID_STARTER.name());
    checkState(!STRIPE_PRICE_ID_PRO.get().isBlank(), "%s not defined", STRIPE_PRICE_ID_PRO.name());
    logger.atInfo().log("requesting Stripe checkout session for %s at %s", kooptian, tier);
    SessionCreateParams params =
        SessionCreateParams.builder()
            .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
            .setSuccessUrl(KT_DOMAIN.get() + "/dashboard?success=true")
            .setCancelUrl(KT_DOMAIN.get() + "/dashboard?canceled=true")
            .setCustomer(kooptian.stripeCustomer().orElseThrow().id())
            .setAutomaticTax(SessionCreateParams.AutomaticTax.builder().setEnabled(false).build())
            .addLineItem(
                SessionCreateParams.LineItem.builder()
                    .setQuantity(1L)
                    // Provide the exact Price ID (for example, pr_1234) of the product you want to
                    // sell
                    .setPrice(
                        tier == KooptianSubscriptionTier.STARTER
                            ? STRIPE_PRICE_ID_STARTER.get()
                            : STRIPE_PRICE_ID_PRO.get())
                    .build())
            .build();
    RequestOptions auth =
        RequestOptions.builder().setApiKey(keychain.getKey(KeyUsage.STRIPE_API).toString()).build();
    Session session =
        getResponse(
            new SdkHttpCmd<>(() -> Session.create(params, auth), params, kooptian),
            rateLimitNormal,
            2);
    return StripeCheckoutSessionBuilder.builder()
        .kooptian(kooptian)
        .stripeId(session.getId())
        .whenCreated(clock.rightNow())
        .whenExpired(Instant.ofEpochSecond(session.getExpiresAt()))
        .checkoutUrl(session.getUrl())
        .build();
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

  private <T> T getResponse(HttpCmd<T> cmd, RateLimiter limiter, int retries) {
    try {
      Thread.sleep(backoff.get().toMillis());
    } catch (InterruptedException e) {
      throw new RuntimeException(e);
    }
    try {
      return runner.run(cmd, limiter);
    } catch (StripeException | IOException e) {
      logger.atSevere().withCause(e).log(
          "request failure, %s retries left: %s", retries, cmd.info());
      if (retries <= 0) {
        failuresByKooptianId
            .computeIfAbsent(cmd.kooptian().id(), (ignored) -> new AtomicLong())
            .incrementAndGet();
        throw new RuntimeException(e);
      }
      // If we got a failure, it may or may not mean that the request we sent was processed. If our
      // request was processed, even partially, Stripe will not actually redo the work, instead
      // sending us a cached version of the error response. In that case there may have been a
      // problem with the request we sent, i.e., an error on our part.
      // If there was some other issue, such as a network or Stripe service outage, the retry may
      // work. We don't change the idempotency key until we've run out of retries (the retries <= 0
      // clause above), at which point we treat it as an error on our part. This way we minimize the
      // risk of duplicate mutations, e.g., double-creation of a customer.
      return getResponse(cmd, limiter, retries - 1);
    }
  }

  private interface StripeSdkCmd<T> {
    T run() throws StripeException, InterruptedException;
  }

  private interface HttpCmd<T> {
    T runWithoutBackoff(RateLimiter limit) throws StripeException, IOException;

    Object info();

    Kooptian kooptian();
  }

  public static final class StripeHttpException extends IOException {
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

  private class SdkHttpCmd<T> implements HttpCmd<T> {
    private final StripeSdkCmd<T> cmd;
    private final Object params;
    private final Kooptian kooptian;

    private SdkHttpCmd(StripeSdkCmd<T> cmd, Object params, Kooptian kooptian) {
      this.cmd = cmd;
      this.params = params;
      this.kooptian = kooptian;
    }

    @Override
    public T runWithoutBackoff(RateLimiter limit) throws StripeException {
      T response;
      try {
        limit.acquire();
        response = cmd.run();
      } catch (InterruptedException e) {
        throw new RuntimeException(
            "aborted Stripe query for customer corresponding to %s because process is terminal"
                .formatted(kooptian));
      } catch (StripeException e) {
        backoff.updateAndGet(StripeHttp::increaseBackoff);
        throw e;
      }
      backoff.updateAndGet(StripeHttp::decreaseBackoff);
      return response;
    }

    @Override
    public Object info() {
      return params;
    }

    @Override
    public Kooptian kooptian() {
      return kooptian;
    }
  }

  private class ManualHttpCmd implements HttpCmd<HttpResponse<String>> {
    private final HttpRequest request;
    private final Kooptian kooptian;

    public ManualHttpCmd(Kooptian kooptian, HttpRequest request) {
      this.request = request;
      this.kooptian = kooptian;
    }

    @Override
    public HttpResponse<String> runWithoutBackoff(RateLimiter limit) throws IOException {
      HttpResponse<String> response;
      try {
        limit.acquire();
        response = client.send(request, HttpResponse.BodyHandlers.ofString());
      } catch (InterruptedException e) {
        throw new RuntimeException(
            "aborted Stripe query for customer corresponding to %s because process is shutting down"
                .formatted(kooptian));
      } catch (IOException e) {
        backoff.updateAndGet(StripeHttp::increaseBackoff);
        throw e;
      }
      if (response.statusCode() >= 400) {
        backoff.updateAndGet(StripeHttp::increaseBackoff);
        if (response.statusCode() == 429) {
          // we hit a rate limit. increase the backoff twice.
          backoff.updateAndGet(StripeHttp::increaseBackoff);
        }
        HttpRequestDetails details = HttpRequestDetails.from(request);
        logger.atSevere().log("failed request with id=%s: %s", details.hashCode(), details);
        throw new StripeHttpException(
            kooptian,
            response.statusCode(),
            "error from Stripe for req id=%s, status=%s, headers=%s, data:\n%s"
                .formatted(
                    details.hashCode(),
                    response.statusCode(),
                    response.headers(),
                    response.body()));
      } else {
        backoff.updateAndGet(StripeHttp::decreaseBackoff);
      }
      return response;
    }

    public Object info() {
      return HttpRequestDetails.from(request);
    }

    @Override
    public Kooptian kooptian() {
      return kooptian;
    }
  }

  @VisibleForTesting
  static final class StripeHttpCmdRunner {
    <T> T run(HttpCmd<T> cmd, RateLimiter limiter) throws StripeException, IOException {
      return cmd.runWithoutBackoff(limiter);
    }
  }
}
