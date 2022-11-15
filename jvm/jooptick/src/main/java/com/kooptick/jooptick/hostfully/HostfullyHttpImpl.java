package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.error.RateLimitException;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.Semaphore;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.eclipse.jetty.http.HttpStatus;

@Singleton
final class HostfullyHttpImpl implements HostfullyHttp {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final URI HOSTFULLY_URI = URI.create("https://api.hostfully.com/v2/");
  private static final String HOSTFULLY_API_KEY_HTTP_HEADER = "X-HOSTFULLY-APIKEY";
  private static final String HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER = "x-ratelimit-remaining";

  private final Env env;
  private final HttpClient http;
  private final RateLimits rateLimitFactory;
  private final ConcurrentMap<HostfullyCredentials, RateLimit> rateLimitByCredentials;
  private final Semaphore connections = new Semaphore(6);
  private final WallClock clock;
  private final HostfullyHttpRecorder recorder;

  @Inject
  HostfullyHttpImpl(
      Env env,
      HttpClient http,
      RateLimits rateLimitFactory,
      WallClock clock,
      HostfullyHttpRecorder recorder) {
    this.env = env;
    this.http = http;
    this.rateLimitFactory = rateLimitFactory;
    this.rateLimitByCredentials = Maps.newConcurrentMap();
    this.clock = clock;
    this.recorder = recorder;
  }

  @Override
  public JsonElement get(String uri, HostfullyCredentials credentials)
      throws RateLimitException, InterruptedException {
    checkArgument(uri.startsWith("/"));
    JsonElement json;
    try {
      connections.acquire();
      var rateLimit =
          rateLimitByCredentials.computeIfAbsent(
              credentials,
              (e) -> {
                // the actual rate limit is 1,000, but if they think we're above... blocked for 1h!
                // adding some fudge factor here in case they're buggy / unjust.
                // rate limiting within a single process like this is completely non-scalable.
                return rateLimitFactory.create(Duration.ofHours(1), 975);
              });
      var timeToWait = rateLimit.acquireOrGetTimeToWait();
      if (!timeToWait.isZero()) {
        throw new RateLimitException(clock.rightNow().plus(timeToWait));
      }
      var url = HOSTFULLY_URI.resolve(uri.substring(1));
      logger.atInfo().log("Hostfully HTTP GET: %s", url);
      var response =
          http.send(
              HttpRequest.newBuilder(url)
                  .timeout(Duration.ofMinutes(5))
                  .header(HOSTFULLY_API_KEY_HTTP_HEADER, credentials.apiKey())
                  .GET()
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() == HttpStatus.FORBIDDEN_403
          || response.statusCode() == HttpStatus.UNAUTHORIZED_401) {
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
          credentials.apiKey().hashCode(),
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
      json = JsonParser.parseString(response.body());
    } catch (IOException e) {
      throw new RuntimeException(e);
    } finally {
      connections.release();
    }
    if (env != Env.PROD) {
      try {
        recorder.record(credentials, uri, json);
      } catch (Exception e) {
        logger.atSevere().withCause(e).log("could not record result of request %s", uri);
      }
    }
    return json;
  }
}
