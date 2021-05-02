package com.kooptick.jooptick.endpoint.jooptick;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.service.integration.IntegrationService;
import com.worthworth.scaffold.common.http.server.Endpoint;
import com.worthworth.scaffold.common.http.server.Verb;
import com.worthworth.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.ws.rs.POST;
import spark.Request;
import spark.Response;

public final class JooptickHttp implements Endpoint {
  public static final String PATH = "refresh";

  @Override
  public String toString() {
    return PATH;
  }

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final IntegrationService service;
  private final Gson gson;

  @Inject
  public JooptickHttp(IntegrationService service, Gson gson) {
    this.service = service;
    this.gson = gson;
  }

  @POST
  public ImportSuccess refresh(String requestId) {
    logger.atInfo().log("refresh request received: %s".formatted(requestId));
    return service.run(requestId);
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasSubPath();
  }

  @Override
  public Object handle(Request request, Response response) throws Exception {
    return refresh(gson.fromJson(request.body(), String.class));
  }
}
