package com.kooptick.jooptick.ignite;

import static com.google.common.base.Preconditions.checkState;
import static com.kooptick.jooptick.flagz.JooptickFlagz.IGNITE;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.endpoint.jooptick.JooptickHttp;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequest;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.worthworth.scaffold.common.http.server.Endpoint;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.inject.Inject;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class RefreshIgnition {
  @FlagInfo(name = "jooptick_url", help = "the URL of the Jooptick service")
  private static final Flag<String> JOOPTICK_URL =
      Flagz.valueOf("").withValidator(s -> !s.isBlank());

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ExecutorService httpExecutor;
  private final HttpClient http;
  private final Gson gson;

  @Inject
  RefreshIgnition(HttpClient http, Gson gson) {
    checkState(!(IGNITE.get() && JOOPTICK_URL.get().isEmpty()));
    httpExecutor = Executors.newCachedThreadPool();
    this.http = http;
    this.gson = gson;
  }

  public void launchJooptick(ImportRefreshRequest request) {
    httpExecutor.submit(
        () -> {
          HttpResponse<String> response;
          try {
            response =
                http.send(
                    HttpRequest.newBuilder(
                            URI.create(JOOPTICK_URL.get())
                                .resolve(Endpoint.path(JooptickHttp.class)))
                        .timeout(Duration.ofMinutes(15))
                        .header("Content-Type", "application/json")
                        .POST(
                            HttpRequest.BodyPublishers.ofString(
                                gson.toJson(request.requestId().value().toString())))
                        .build(),
                    HttpResponse.BodyHandlers.ofString());
          } catch (IOException | InterruptedException e) {
            throw new RuntimeException(e);
          }
          String refreshId = request.requestId().string();
          if (response.statusCode() != 200) {
            logger.atSevere().log(
                "refresh %s returned HTTP status %s: \n%s",
                refreshId, response.statusCode(), response.body());
          }
          ImportSuccess result = gson.fromJson(response.body(), ImportSuccess.class);
          if (result == ImportSuccess.SUCCESS) {
            logger.atInfo().log("refresh %s succeeded", refreshId);
          } else {
            logger.atSevere().log("refresh %s failed: %s", refreshId, request);
          }
        });
  }
}
