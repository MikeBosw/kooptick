package com.kooptick.jooptick.ignite.endpoint;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.inject.Singleton;
import javax.ws.rs.POST;
import spark.Request;
import spark.Response;

abstract class JooptickKtgEndpoint implements Endpoint {
  private static final FluentLogger logger = forEnclosingClass();
  private final Class<? extends KtgTriggeredEvent> requestType;
  private final Deps deps;

  @Singleton
  static final class Deps {
    private final Gson gson;
    private final JooptickIgniteService service;

    @Inject
    Deps(Gson gson, JooptickIgniteService service) {
      this.gson = gson;
      this.service = service;
    }
  }

  JooptickKtgEndpoint(Deps deps, Class<? extends KtgTriggeredEvent> requestType) {
    this.deps = deps;
    this.requestType = requestType;
  }

  @Override
  public final boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }

  @Override
  public final Object handle(Request request, Response response) throws Exception {
    return onRequest(request);
  }

  @POST
  public final String onRequest(Request request) {
    KtgTriggeredEvent event = deps.gson.fromJson(request.body(), requestType);
    logger.atInfo().log("received event %s", event);
    deps.service.onKtgEvent(event);
    return "";
  }
}
