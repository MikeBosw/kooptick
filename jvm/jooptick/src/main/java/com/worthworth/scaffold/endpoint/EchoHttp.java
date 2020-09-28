package com.worthworth.scaffold.endpoint;

import com.google.common.collect.ImmutableList;
import com.worthworth.scaffold.entity.Echo;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.service.echo.EchoService;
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

  private final EchoService echoService;

  @Inject
  EchoHttp(EchoService echoService) {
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
