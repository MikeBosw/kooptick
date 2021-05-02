package com.worthworth.scaffold.common.http.server;

import static com.google.common.base.Preconditions.checkNotNull;

import com.google.common.collect.ImmutableSet;
import javax.ws.rs.Path;

public record HttpServerConfig(ImmutableSet<Endpoint> endpoints) {
  public HttpServerConfig {
    endpoints.forEach(
        e ->
            checkNotNull(
                e.getClass().getDeclaredAnnotation(Path.class),
                "Endpoints must declare a @Path annotation; this one does not: %s",
                e));
  }
}
