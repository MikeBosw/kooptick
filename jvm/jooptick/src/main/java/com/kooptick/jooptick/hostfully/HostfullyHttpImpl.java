package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.thread.*;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.Semaphore;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.eclipse.jetty.http.HttpStatus;

@Singleton
final class HostfullyHttpImpl implements HostfullyHttp {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String REAL_DOMAIN = "api.hostfully.com";
  private static final String TEST_DOMAIN = "sandbox-api.hostfully.com";
  private static final URI HOSTFULLY_REAL_URI = URI.create("https://" + REAL_DOMAIN + "/v2/");
  private static final URI HOSTFULLY_TEST_URI = URI.create("https://" + TEST_DOMAIN + "/v2/");
  private static final String HOSTFULLY_API_KEY_HTTP_HEADER = "X-HOSTFULLY-APIKEY";
  private static final String HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER = "x-ratelimit-remaining";

  private final Env env;
  private final HttpClient http;
  private final RateLimits rateLimits;
  private final Backoffs backoffs;
  private final ConcurrentMap<HostfullyCredentials, RateLimit> rateLimitByCredentials;
  private final ConcurrentMap<HostfullyCredentials, Backoff> backoffByCredentials;
  private final Semaphore connections = new Semaphore(6);
  private final HostfullyHttpRecorder recorder;
  private final WallClock clock;
  private final URI baseUrl;

  @Inject
  HostfullyHttpImpl(
      Env env,
      HttpClient http,
      RateLimits rateLimits,
      Backoffs backoffs,
      HostfullyHttpRecorder recorder,
      WallClock clock) {
    this.env = env;
    this.http = http;
    this.rateLimits = rateLimits;
    this.backoffs = backoffs;
    this.clock = clock;
    this.rateLimitByCredentials = Maps.newConcurrentMap();
    this.backoffByCredentials = Maps.newConcurrentMap();
    this.recorder = recorder;
    this.baseUrl =
        (env == Env.DEV && HostfullyFlagz.SANDBOX_HOSTFULLY.get())
            ? HOSTFULLY_TEST_URI
            : HOSTFULLY_REAL_URI;
  }

  @Override
  public JsonElement get(String uri, HostfullyCredentials credentials, Options options)
      throws InterruptedException {
    checkArgument(uri.startsWith("/"));
    JsonElement json;
    Duration elapsed;
    try {
      connections.acquire();
      RateLimit rateLimit =
          rateLimitByCredentials.computeIfAbsent(
              credentials,
              (e) -> {
                // the actual rate limit is 1,000, but if they think we're above... blocked for 1h!
                // adding some fudge factor here in case they're buggy / unjust.
                // rate limiting within a single process like this is completely non-scalable.
                return rateLimits.create(Duration.ofHours(1), 975);
              });
      Backoff backoff =
          backoffByCredentials.computeIfAbsent(
              credentials, e -> backoffs.quadratic(rateLimit, logger));
      Instant start = clock.rightNow();
      json =
          backoff
              .ifFailsDoThrow()
              .throwingInterrupt()
              .awaitAndTry(
                  Retries.of(options.failFast() ? 0 : 5), () -> get(uri, credentials, rateLimit))
              .result()
              .orElseThrow(
                  () ->
                      new HostfullyHttpException(
                          "ran out of retries",
                          -1,
                          "an error should've been thrown earlier preventing us from ever reaching"
                              + " this code, but somehow wasn't"));
      elapsed = Duration.between(start, clock.rightNow());
    } finally {
      connections.release();
    }
    if (env != Env.PROD) {
      try {
        recorder.record(credentials, uri, json, elapsed);
      } catch (Exception e) {
        logger.atSevere().withCause(e).log("could not record result of request %s", uri);
      }
    }
    return json;
  }

  private JsonElement get(String uri, HostfullyCredentials credentials, RateLimit rateLimit)
      throws InterruptedException {
    var url = baseUrl.resolve(uri.substring(1));
    logger.atInfo().log("Hostfully HTTP GET: %s", url);
    HttpResponse<String> response;
    try {
      response =
          http.send(
              HttpRequest.newBuilder(url)
                  .timeout(Duration.ofMinutes(5))
                  .header(HOSTFULLY_API_KEY_HTTP_HEADER, credentials.partnerOrApiKey())
                  .GET()
                  .build(),
              HttpResponse.BodyHandlers.ofString());
    } catch (IOException e) {
      throw new RuntimeException(e);
    }
    if (response.statusCode() == HttpStatus.FORBIDDEN_403
        || response.statusCode() == HttpStatus.UNAUTHORIZED_401) {
      rateLimit.consumeMax();
      throw new ReadableException("This API key does not appear to be valid.", response.body());
    }
    if (response.statusCode() >= 400) {
      logger.atSevere().log("failed GET of %s; body: %s", url, response.body());
      logger.atSevere().log("failed GET of %s; headers: %s", url, response.headers());
      throw new HostfullyHttpException(
          "failed GET of %s: %s".formatted(url, response.statusCode()),
          response.statusCode(),
          response.body());
    }
    logger.atInfo().log(
        "hostfully rate limit remaining for credentials with hash %s: %s",
        credentials.partnerOrApiKey().hashCode(),
        response.headers().allValues(HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER));
    try {
      var remainingRequestsStr =
          response.headers().firstValue(HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER);
      if (remainingRequestsStr.isPresent()) {
        var remainingRequests = Integer.parseInt(remainingRequestsStr.get());
        if (remainingRequests <= 25) {
          logger.atWarning().log(
              "Hostfully says we're down to %s requests. "
                  + "Consuming all of the rate limiter's permits.",
              remainingRequests);
          rateLimit.consumeMax();
        }
      }
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("could not determine remaining Hostfully quota");
    }
    return JsonParser.parseString(response.body());
  }
}
