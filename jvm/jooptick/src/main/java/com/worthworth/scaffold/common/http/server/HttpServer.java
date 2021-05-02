package com.worthworth.scaffold.common.http.server;

import static com.worthworth.scaffold.common.http.server.Verb.GET;
import static com.worthworth.scaffold.common.http.server.Verb.POST;
import static spark.Spark.after;
import static spark.Spark.get;
import static spark.Spark.notFound;
import static spark.Spark.options;
import static spark.Spark.port;
import static spark.Spark.post;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.worthworth.scaffold.common.error.ClientException;
import com.worthworth.scaffold.common.error.ReadableException;
import com.worthworth.scaffold.common.json.Json;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.servlet.http.HttpServletResponse;
import javax.ws.rs.core.StreamingOutput;
import org.eclipse.jetty.http.HttpStatus;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import spark.Request;
import spark.Response;
import spark.Spark;

@Singleton
public final class HttpServer {

  @FlagInfo(name = "api_port", help = "the service's API port (if serving HTTP)")
  private static final Flag<Integer> API_PORT = Flagz.valueOf(8181);

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final HttpServerConfig config;
  private final Gson gson;
  private final CorsFilter cors;

  @Inject
  HttpServer(HttpServerConfig config, Gson gson, CorsFilter cors) {
    this.config = config;
    this.gson = gson;
    this.cors = cors;
  }

  public void start() {
    logger.atInfo().log("listening on port %s", API_PORT.get());
    port(API_PORT.get());
    notFound(this::serveNotFound);
    get("/", this::healthCheck);
    get("", this::healthCheck);
    for (Endpoint endpoint : config.endpoints()) {
      for (String path : paths(endpoint)) {
        options(path, (req, rep) -> "");
        get(path, endpoint.mimeType(), (req, rep) -> dispatch(endpoint, req, rep, GET));
        post(path, endpoint.mimeType(), (req, rep) -> dispatch(endpoint, req, rep, POST));
      }
      logger.atInfo().log(
          "registered %s endpoint at /%s", endpoint.getClass().getSimpleName(), endpoint.path());
    }
    after(cors);
  }

  private Object healthCheck(Request request, Response response) {
    logger.atInfo().log("health check request received from %s: %s", request.ip(), string(request));
    return "";
  }

  private static ImmutableList<String> paths(Endpoint endpoint) {
    return ImmutableList.of(
        "/api/v1/%s".formatted(endpoint.path()),
        "/api/v1/%s/".formatted(endpoint.path()),
        "/api/v1/%s/%s".formatted(endpoint.path(), endpoint.pathParam()));
  }

  public void stop() {
    Spark.stop();
  }

  private Object dispatch(Endpoint endpoint, Request req, Response rep, Verb verb) {
    VerbType verbType =
        req.params(endpoint.pathParam()) == null ? VerbType.INTRANSITIVE : VerbType.TRANSITIVE;
    if (!endpoint.handles(verb, verbType)) {
      logger.atWarning().log(
          "invalid request sent to endpoint %s: %s", endpoint.path(), string(req));
      return serveNotFound(req, rep);
    }
    try {
      Object result = endpoint.handle(req, rep);
      if (result instanceof StreamingOutput output) {
        output.write(rep.raw().getOutputStream());
        return rep.raw();
      }
      if (result instanceof HttpServletResponse) {
        return result;
      }
      return gson.toJson(result);
    } catch (Exception e) {
      if (e instanceof ClientException) {
        rep.status(HttpStatus.BAD_REQUEST_400);
      } else {
        rep.status(HttpStatus.INTERNAL_SERVER_ERROR_500);
      }
      if (e instanceof ReadableException) {
        logger.atSevere().log("returning %s to request %s", e.getMessage(), string(req));
      } else {
        logger.atSevere().withCause(e).log("return error response to %s", string(req));
      }
      return """
          {"error": %s}""".formatted(gson.toJson(e.getMessage()));
    }
  }

  private String string(Request req) {
    return """
        {"verb": %s, "path": %s, "params": %s, "body": %s}
        """
        .formatted(
            gson.toJson(req.requestMethod()),
            gson.toJson(req.pathInfo()),
            gson.toJson(req.params()),
            Json.isJson(req.body()) ? req.body() : gson.toJson(req.body()));
  }

  private String serveNotFound(Request req, Response rep) {
    logger.atInfo().log("404: %s", string(req));
    rep.type("application/json");
    rep.status(404);
    return """
        {"error": "not found: %s"}
        """.formatted(req.pathInfo());
  }
}
