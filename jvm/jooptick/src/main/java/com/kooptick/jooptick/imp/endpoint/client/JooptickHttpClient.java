package com.kooptick.jooptick.imp.endpoint.client;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.imp.endpoint.JooptickEndpoint;
import com.kooptick.jooptick.imp.endpoint.entity.JooptickRequest;
import com.kooptick.jooptick.imp.endpoint.entity.JooptickResponse;
import com.loopathena.scaffold.auth.google.GcpAuth;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.Backoffs;
import com.loopathena.scaffold.common.thread.Retries;
import com.loopathena.scaffold.endpoint.echo.EchoHttp;
import com.loopathena.scaffold.entity.Echo;
import java.io.IOException;
import java.net.ConnectException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
public final class JooptickHttpClient {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(name = "jooptick_url", help = "the URL of the Jooptick GCR service")
  private static final Flag<String> JOOPTICK_URL =
      Flagz.valueOf("").withValidator(s -> !s.isBlank());

  private record Response(String body, int status) {}

  private final Backoff backoff;
  private final HttpClient http;
  private final GcpAuth auth;
  private final Gson gson;

  @Inject
  JooptickHttpClient(Backoffs backoffs, HttpClient http, GcpAuth auth, Gson gson) {
    this.backoff = backoffs.quadratic(logger);
    this.http = http;
    this.auth = auth;
    this.gson = gson;
  }

  public void init() {
    this.auth.init();
    try {
      this.echo(new Echo("ping"));
      logger.atInfo().log("started, and connectivity confirmed");
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("started, but connectivity was not confirmed");
    }
  }

  public JooptickResponse refresh(ImpAttempt.Request request, Instant timeout)
      throws ConnectException {
    Response response =
        request(new JooptickRequest(request.requestId(), timeout), JooptickEndpoint.class);
    if (response.status() != 200) {
      throw new ConnectException(
          "got response %s from Jooptick service".formatted(response.status()));
    }
    return gson.fromJson(response.body(), JooptickResponse.class);
  }

  public Echo echo(Echo message) {
    Response response;
    try {
      response = request(message, EchoHttp.class);
    } catch (ConnectException e) {
      throw new RuntimeException(e);
    }
    return gson.fromJson(response.body(), Echo.class);
  }

  private Response request(Object content, Class<? extends Endpoint> endpoint)
      throws ConnectException {
    checkState(!JOOPTICK_URL.get().isBlank(), "must specify --jooptick_url");
    HttpResponse<String> response;
    try {
      URI url = URI.create(JOOPTICK_URL.get()).resolve(Endpoint.path(endpoint));
      HttpRequest httpRequest =
          auth.withAuthHeader(url, HttpRequest.newBuilder())
              .header("Content-Type", "application/json")
              .uri(url)
              .timeout(Duration.ofMinutes(15))
              .POST(HttpRequest.BodyPublishers.ofString(gson.toJson(content)))
              .build();
      logger.atFine().log("sending request: %s", httpRequest);
      response =
          backoff
              .ifFailsDoThrow()
              .throwingInterrupt()
              .awaitAndTry(
                  Retries.of(5),
                  () -> {
                    try {
                      return http.send(httpRequest, HttpResponse.BodyHandlers.ofString());
                    } catch (IOException e) {
                      throw new RuntimeException(e);
                    }
                  })
              .result()
              .orElseThrow(
                  () ->
                      new IllegalStateException(
                          "an error should've been thrown earlier preventing us from ever reaching"
                              + " this code, but somehow wasn't"));
    } catch (ConnectException e) {
      throw e;
    } catch (IOException | InterruptedException e) {
      throw new RuntimeException(e);
    }
    if (response.statusCode() != 200) {
      logger.atSevere().log(
          "%s(%s) returned an HTTP %s: \n%s",
          endpoint.getSimpleName(), content, response.statusCode(), response.body());
    } else {
      logger.atFine().log(
          "%s(%s) returned an HTTP 200: %s", endpoint.getSimpleName(), content, response.body());
    }
    return new Response(response.body(), response.statusCode());
  }

  public static void main(String[] args) {
    Flags.initFlagz(args);
    Injector injector = Modules.injector(Env.PROD, App.CLI_TOOL);
    injector.getInstance(GcpAuth.class).init();
    injector.getInstance(JooptickHttpClient.class).echo(new Echo("hello, world"));
  }
}
