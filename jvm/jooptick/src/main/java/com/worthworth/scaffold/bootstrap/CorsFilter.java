package com.worthworth.scaffold.bootstrap;

import com.google.common.base.Strings;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.worthworth.scaffold.common.Env;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerRequestFilter;
import javax.ws.rs.container.ContainerResponseContext;
import javax.ws.rs.container.ContainerResponseFilter;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.Provider;

@Provider
@Singleton
public final class CorsFilter implements ContainerRequestFilter, ContainerResponseFilter {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final ImmutableSet<String> ACCEPTABLE_DEV_ORIGINS =
      ImmutableSet.of("http://localhost:3000", "http://127.0.0.1:3000");
  private static final ImmutableSet<String> ACCEPTABLE_PROD_ORIGINS =
      ImmutableSet.of("https://www.kooptick.com");
  private final Env env;

  @Inject
  CorsFilter(Env env) {
    this.env = env;
  }

  private static boolean isPreflightRequest(ContainerRequestContext request) {
    return request.getHeaderString("Origin") != null
        && request.getMethod().equalsIgnoreCase("OPTIONS");
  }

  @Override
  public void filter(ContainerRequestContext req, ContainerResponseContext res) {
    String origin = Strings.nullToEmpty(req.getHeaderString("Origin"));
    if (env == Env.DEV && !ACCEPTABLE_DEV_ORIGINS.contains(origin)) {
      return;
    }
    if (env == Env.PROD && !ACCEPTABLE_PROD_ORIGINS.contains(origin)) {
      return;
    }
    logger.atFine().log("adding CORS headers to response to %s", origin);
    res.getHeaders().add("Access-Control-Allow-Origin", origin);
    res.getHeaders().add("Access-Control-Allow-Headers", "Content-Type,Authorization");
    res.getHeaders().add("Access-Control-Allow-Credentials", "true");
  }

  @Override
  public void filter(ContainerRequestContext req) {
    if (isPreflightRequest(req)) {
      logger.atFine().log(
          "received a CORS sniff from origin=%s",
          Strings.nullToEmpty(req.getHeaderString("Origin")));
      req.abortWith(Response.ok().build());
    }
  }
}
