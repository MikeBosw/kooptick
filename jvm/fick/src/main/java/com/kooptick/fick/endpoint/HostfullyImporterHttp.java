package com.kooptick.fick.endpoint;

import static com.kooptick.fick.entity.HoomIntegrationKt.forWeb;
import static com.kooptick.fick.entity.HoomIntegrationKt.toJsonizable;

import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.common.Env;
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
import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

/**
 * Serves our echo service over HTTP. The REST framework we use, Jersey, scans for any class with a
 * REST annotation. In doing so, Jersey notices this class, instantiates it, and exposes it as an
 * HTTP endpoint.
 */
@RolesAllowed("USER")
@Path("integrate")
public final class HostfullyImporterHttp {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final ImmutableSet<String> USERNAME_WHITELIST =
      ImmutableSet.of("mb@kooptick.com", "ms@kooptick.com");

  private final HostfullyImporterService hostfullyImporterService;
  private final Env env;

  @Inject
  HostfullyImporterHttp(HostfullyImporterService hostfullyImporterService, Env env) {
    this.hostfullyImporterService = hostfullyImporterService;
    this.env = env;
  }

  @POST
  @Produces(MediaType.APPLICATION_JSON)
  public HoomIntegrationForJsonWeb create(HostfullyImportRequest request, @Context User user) {
    logger.atInfo().log("Hostfully import request received from user " + user.username());
    if (env == Env.PROD) {
      if (!USERNAME_WHITELIST.contains(user.username().toLowerCase())) {
        logger.atWarning().log(
            "Rejecting integration request from user %s because they aren't whitelisted.",
            user.username());
        throw new WebApplicationException(Response.Status.UNAUTHORIZED);
      }
    }
    return forWeb(
        toJsonizable(
            hostfullyImporterService.createIntegration(
                user, new HostfullyCredentials(request.getApiKey()))));
  }
}
