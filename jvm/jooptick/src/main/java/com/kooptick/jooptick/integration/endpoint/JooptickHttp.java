package com.kooptick.jooptick.integration.endpoint;

import com.google.gson.Gson;
import com.kooptick.jooptick.entity.integration.ImportAttempt.ImportRefreshRequestId;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.worthworth.scaffold.common.http.server.Endpoint;
import com.worthworth.scaffold.common.http.server.Verb;
import com.worthworth.scaffold.common.http.server.VerbType;
import javax.inject.Inject;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import spark.Request;
import spark.Response;

@Path("refresh")
public final class JooptickHttp implements Endpoint {
  private final JooptickHttpService service;
  private final Gson gson;

  @Inject
  public JooptickHttp(JooptickHttpService service, Gson gson) {
    this.service = service;
    this.gson = gson;
  }

  @POST
  public ImportSuccess refresh(ImportRefreshRequestId requestId) {
    return service.run(requestId);
  }

  @Override
  public boolean handles(Verb verb, VerbType verbType) {
    return verb == Verb.POST && verbType.hasNoSubPath();
  }

  @Override
  public Object handle(Request request, Response response) {
    return refresh(gson.fromJson(request.body(), ImportRefreshRequestId.class));
  }
}
