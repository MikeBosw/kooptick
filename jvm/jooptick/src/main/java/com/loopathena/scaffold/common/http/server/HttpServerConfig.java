package com.loopathena.scaffold.common.http.server;

import static com.google.common.base.Preconditions.checkNotNull;

import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import javax.ws.rs.Path;

public record HttpServerConfig(ImmutableSet<Endpoint> endpoints, int port) {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public HttpServerConfig(ImmutableSet<Endpoint> endpoints) {
    this(endpoints, getDefaultPort());
  }

  public HttpServerConfig {
    endpoints.forEach(
        e ->
            checkNotNull(
                e.getClass().getDeclaredAnnotation(Path.class),
                "Endpoints must declare a @Path annotation; this one does not: %s",
                e));
  }

  private static int getDefaultPort() {
    String envPort = System.getenv("PORT");
    int port;
    if (envPort == null) {
      port = 8181;
      logger.atInfo().log("no PORT env variable, using default of %s", port);
    } else {
      port = Integer.parseInt(envPort);
      logger.atInfo().log("using PORT env variable %s", port);
    }
    return port;
  }
}
