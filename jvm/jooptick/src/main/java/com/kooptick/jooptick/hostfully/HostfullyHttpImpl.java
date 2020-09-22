package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static java.nio.charset.StandardCharsets.UTF_8;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.common.thread.RateLimit;
import com.kooptick.jooptick.scheduler.entity.ImportCredentialsHostfully;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.Base64;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Semaphore;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyHttpImpl implements HostfullyHttp {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final URI HOSTFULLY_URI = URI.create("https://api.hostfully.com/v1/");
  private static final String HOSTFULLY_API_KEY_HTTP_HEADER = "X-HOSTFULLY-APIKEY";
  private static final String HOSTFULLY_REQUESTS_REMAINING_HTTP_HEADER = "x-ratelimit-remaining";

  private final Env env;
  private final HttpClient http;
  private final RateLimit.Factory rateLimitFactory;
  private final ConcurrentMap<ImportCredentialsHostfully, RateLimit> rateLimitByCredentials;
  private final Semaphore connections = new Semaphore(6);
  private final ExecutorService recordingExecutor;

  @Inject
  HostfullyHttpImpl(
      Env env,
      HttpClient http,
      RateLimit.Factory rateLimitFactory,
      ConcurrentMap<ImportCredentialsHostfully, RateLimit> rateLimitByCredentials) {
    this.env = env;
    this.http = http;
    this.rateLimitFactory = rateLimitFactory;
    this.rateLimitByCredentials = rateLimitByCredentials;
    this.recordingExecutor = Executors.newSingleThreadExecutor();
  }

  private JsonElement get(String uri, ImportCredentialsHostfully credentials)
      throws HostfullyRateLimitException {
    checkArgument(
        !uri.startsWith("/")
            && (!uri.contains("?") || uri.substring(0, uri.indexOf('?')).endsWith("/")));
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
      if (!rateLimit.acquirePermission()) {
        throw new HostfullyRateLimitException();
      }
      var url = HOSTFULLY_URI.resolve(uri);
      logger.atInfo().log("Hostfully HTTP GET: %s", url);
      var response =
          http.send(
              HttpRequest.newBuilder(url)
                  .timeout(Duration.ofMinutes(5))
                  .header(HOSTFULLY_API_KEY_HTTP_HEADER, credentials.apiKey())
                  .GET()
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      if (response.statusCode() == 403) {
        throw new HostfullyApiKeyException(response.body());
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
      new Gson();
      var json = JsonParser.parseString(response.body());
      record(uri, json);
      return json;
    } catch (InterruptedException | IOException e) {
      throw new RuntimeException(e);
    } finally {
      connections.release();
    }
  }

  private void record(String url, JsonElement json) {
    var recordingDirAsString = HostfullyFlagz.HOSTFULLY_RECORDING_DIR.get();
    if (recordingDirAsString.isEmpty()) {
      return;
    }
    if (env != Env.DEV && env != Env.TEST) {
      return;
    }
    recordingExecutor.submit(
        () -> {
          try {
            var dir = Paths.get(recordingDirAsString);
            //noinspection ResultOfMethodCallIgnored
            dir.toFile().mkdirs();
            var name =
                new String(
                    Base64.getUrlEncoder()
                        .encode(MessageDigest.getInstance("SHA-256").digest(url.getBytes(UTF_8))),
                    UTF_8);
            logger.atFine().log("recorded Hostfully response for %s to %s.json", url, name);
            Path file = Files.createFile(dir.resolve("$name.json"));
            var jsonWithUrl = new JsonObject();
            jsonWithUrl.add("uri", new JsonPrimitive(url));
            jsonWithUrl.add("response", json);
            Files.writeString(file, jsonWithUrl.toString());
          } catch (IOException | NoSuchAlgorithmException e) {
            logger.atSevere().withCause(e).log();
          }
        });
  }
}
