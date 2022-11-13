package com.loopathena.scaffold.common.http.server;

import com.google.common.base.Strings;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.common.Env;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.ws.rs.ext.Provider;
import spark.Filter;
import spark.Request;
import spark.Response;

@Provider
@Singleton
public final class CorsFilter implements Filter {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final ImmutableSet<String> ACCEPTABLE_DEV_ORIGINS =
      ImmutableSet.of("http://localhost:8000", "http://127.0.0.1:8000");
  private static final ImmutableSet<String> ACCEPTABLE_PROD_ORIGINS =
      ImmutableSet.of("https://www.kooptick.com", "https://kooptick.com");
  private final Env env;

  @Inject
  CorsFilter(Env env) {
    this.env = env;
  }

  private static boolean isPreflightRequest(Request req) {
    return req.requestMethod().equalsIgnoreCase("OPTIONS");
  }

  @Override
  public void handle(Request req, Response res) {
    if (isPreflightRequest(req)) {
      logger.atInfo().log(
          "received CORS sniff from origin=%s, all headers=%s",
          req.headers("Origin"), req.headers());
    }
    String origin =
        Optional.ofNullable(req.headers("Origin"))
            .orElse(Strings.nullToEmpty(req.headers("X-Real-IP")));
    if (env == Env.DEV && !ACCEPTABLE_DEV_ORIGINS.contains(origin)) {
      return;
    }
    if (env == Env.PROD && !ACCEPTABLE_PROD_ORIGINS.contains(origin)) {
      logger.atInfo().log(
          "denying CORS to origin \"%s\", request=%s, headers=%s",
          origin, req.pathInfo(), req.headers());
      return;
    }
    logger.atInfo().log("adding CORS headers to response to %s", origin);
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");
    res.header("Access-Control-Allow-Credentials", "true");
  }
}
