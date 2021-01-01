package com.worthworth.scaffold.endpoint;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.service.echo.EchoService;
import com.worthworth.scaffold.entity.Echo;
import javax.inject.Inject;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;

/**
 * Serves our echo service over HTTP. The REST framework we use, Jersey, scans for any class with a
 * REST annotation. In doing so, Jersey notices this class, instantiates it, and exposes it as an
 * HTTP endpoint.
 */
@Path("echo")
public final class EchoHttp {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final EchoService echoService;

  @Inject
  EchoHttp(EchoService echoService) {
    logger.atInfo().log("echo service constructed (not necessarily serving it though)");
    this.echoService = echoService;
  }

  @POST
  @Produces(MediaType.APPLICATION_JSON)
  public Echo echo(Echo message, @Context Kooptian kooptian) {
    System.out.println("echoing a message to " + kooptian.username());
    return echoService.echo(message);
  }

  @GET
  @Path("history")
  public ImmutableList<Echo> history() {
    return echoService.history();
  }
}
