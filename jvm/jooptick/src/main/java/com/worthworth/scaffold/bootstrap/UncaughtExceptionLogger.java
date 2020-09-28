package com.worthworth.scaffold.bootstrap;

import com.google.common.flogger.FluentLogger;
import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
final class UncaughtExceptionLogger extends Throwable implements ExceptionMapper<Throwable> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Override
  public Response toResponse(Throwable exception) {
    if (exception instanceof WebApplicationException) {
      return ((WebApplicationException) exception).getResponse();
    }
    logger.atSevere().withCause(exception).log(
        "an uncaught exception is propagating to the client as HTTP 500");
    return Response.serverError().build();
  }
}
