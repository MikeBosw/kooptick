package com.bosworth.michael.endpoint;

import com.bosworth.michael.entity.Echo;
import com.bosworth.michael.service.echo.EchoService;
import com.google.common.collect.ImmutableList;
import javax.inject.Inject;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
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
  public Echo echo(Echo message) {
    return echoService.echo(message);
  }

  @GET
  @Path("history")
  public ImmutableList<Echo> history() {
    return echoService.history();
  }
}
