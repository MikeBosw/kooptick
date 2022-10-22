package com.kooptick.jooptick.ignite.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.ignite.KtgEvent;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import spark.Request;
import spark.Response;

@Path("notify")
public final class JooptickIgniteAwakenHttp implements Endpoint {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final JooptickIgniteAwakenService service;
  private final Gson gson;

  @Inject
  public JooptickIgniteAwakenHttp(JooptickIgniteAwakenService service, Gson gson) {
    this.service = service;
    this.gson = gson;
  }

  @POST
  public String onEvent(KtgEvent event) {
    logger.atInfo().log("received event: %s", event);
    service.onKtgEvent(event);
    return "";
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }

  @Override
  public Object handle(Request request, Response response) throws Exception {
    return onEvent(gson.fromJson(request.body(), KtgEvent.class));
  }
}
