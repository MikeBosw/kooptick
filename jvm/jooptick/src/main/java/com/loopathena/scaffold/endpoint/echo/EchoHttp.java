package com.loopathena.scaffold.endpoint.echo;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.service.echo.EchoService;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import com.loopathena.scaffold.entity.Echo;
import javax.inject.Inject;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import spark.Request;
import spark.Response;

/** Serves our echo service over HTTP. */
@Path("echo")
public final class EchoHttp implements Endpoint {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Gson gson;

  @Override
  public String toString() {
    return "echo";
  }

  private final EchoService echoService;

  @Inject
  EchoHttp(Gson gson, EchoService echoService) {
    this.gson = gson;
    this.echoService = echoService;
  }

  @GET
  public Echo echo(Echo message) {
    logger.atInfo().log("echoing %s", message);
    return echoService.echo(message);
  }

  @Override
  public Object handle(Request request, Response response) {
    return echo(gson.fromJson(request.body(), Echo.class));
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }
}
