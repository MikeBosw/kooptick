package com.kooptick.fick.bootstrap;

import com.google.common.flogger.FluentLogger;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
final class UncaughtExceptionLogger extends Throwable implements ExceptionMapper<Throwable> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Override
  public Response toResponse(Throwable exception) {
    logger.atSevere().withCause(exception).log();
    return Response.serverError().build();
  }
}
