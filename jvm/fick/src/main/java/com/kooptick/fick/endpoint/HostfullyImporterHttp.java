package com.kooptick.fick.endpoint;

import static com.kooptick.fick.entity.HoomIntegrationKt.forWeb;
import static com.kooptick.fick.entity.HoomIntegrationKt.toJsonizable;

import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.entity.HoomIntegrationForJsonWeb;
import com.kooptick.fick.entity.HostfullyCredentials;
import com.kooptick.fick.entity.User;
import com.kooptick.fick.service.importer.hostfully.HostfullyImportRequest;
import com.kooptick.fick.service.importer.hostfully.HostfullyImporterService;
import javax.annotation.security.RolesAllowed;
import javax.inject.Inject;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;

/**
 * Serves our echo service over HTTP. The REST framework we use, Jersey, scans for any class with a
 * REST annotation. In doing so, Jersey notices this class, instantiates it, and exposes it as an
 * HTTP endpoint.
 */
@RolesAllowed("USER")
@Path("integrate")
public final class HostfullyImporterHttp {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HostfullyImporterService hostfullyImporter;

  @Inject
  HostfullyImporterHttp(HostfullyImporterService hostfullyImporter) {
    this.hostfullyImporter = hostfullyImporter;
  }

  @POST
  @Produces(MediaType.APPLICATION_JSON)
  public HoomIntegrationForJsonWeb create(HostfullyImportRequest request, @Context User user) {
    logger.atInfo().log("Hostfully import request received from user " + user.username());
    return forWeb(
        toJsonizable(
            hostfullyImporter.createIntegration(
                user, new HostfullyCredentials(request.getApiKey()))));
  }
}
