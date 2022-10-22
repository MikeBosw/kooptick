package com.kooptick.jooptick.imp.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.imp.endpoint.entity.JooptickRequest;
import com.kooptick.jooptick.imp.endpoint.entity.JooptickResponse;
import com.loopathena.scaffold.common.http.server.Endpoint;
import com.loopathena.scaffold.common.http.server.Verb;
import com.loopathena.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import spark.Request;
import spark.Response;

@Path("refresh")
public final class JooptickHttp implements Endpoint {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final JooptickHttpService service;
  private final Gson gson;

  @Inject
  public JooptickHttp(JooptickHttpService service, Gson gson) {
    this.service = service;
    this.gson = gson;
  }

  @POST
  public JooptickResponse refresh(JooptickRequest request) {
    ImpAttempt.Result result = service.run(request.requestId(), request.timeout());
    logger.atInfo().log("returning result %s for request %s", result, request);
    return new JooptickResponse(request.requestId(), result);
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }

  @Override
  public Object handle(Request request, Response response) {
    return refresh(gson.fromJson(request.body(), JooptickRequest.class));
  }
}
