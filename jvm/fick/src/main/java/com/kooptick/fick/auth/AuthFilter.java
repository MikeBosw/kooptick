package com.kooptick.fick.auth;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Sets;
import java.util.Arrays;
import java.util.Optional;
import java.util.Set;
import javax.annotation.security.DenyAll;
import javax.annotation.security.PermitAll;
import javax.annotation.security.RolesAllowed;
import javax.inject.Inject;
import javax.inject.Provider;
import javax.ws.rs.container.ContainerRequestContext;
import javax.ws.rs.container.ContainerRequestFilter;
import javax.ws.rs.container.ResourceInfo;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.Response;

public final class AuthFilter implements ContainerRequestFilter {
  private final Provider<JwtParser> jwtParser;
  private final ResourceInfo resourceInfo;

  @Inject
  AuthFilter(@Context ResourceInfo resourceInfo, Provider<JwtParser> jwtParser) {
    this.resourceInfo = resourceInfo;
    this.jwtParser = jwtParser;
  }

  @Override
  public void filter(ContainerRequestContext context) {
    if (isAuthorized(context)) {
      return;
    }

    context.abortWith(Response.status(Response.Status.FORBIDDEN).entity("Forbidden.").build());
  }

  private boolean isAuthorized(ContainerRequestContext context) {
    Class clazz = resourceInfo.getResourceClass();
    if (clazz.isAnnotationPresent(PermitAll.class)) {
      return true;
    }
    if (clazz.isAnnotationPresent(DenyAll.class)) {
      context.abortWith(Response.status(Response.Status.FORBIDDEN).entity("Forbidden.").build());
      return false;
    }
    if (!clazz.isAnnotationPresent(RolesAllowed.class)) {
      throw new RuntimeException("Endpoint did not define PermitAll, DenyAll, or RolesAllowed.");
    }
    Optional<JwtInfo> jwtInfoMaybe =
        this.jwtParser.get().decodeHeader(context.getHeaders().getFirst("Authorization"));
    if (jwtInfoMaybe.isEmpty()) {
      context.abortWith(Response.status(Response.Status.FORBIDDEN).entity("Forbidden.").build());
      return false;
    }
    ImmutableSet<String> rolesActual =
        jwtInfoMaybe
            .get()
            .roles()
            .stream()
            .map(role -> role.name().toUpperCase())
            .collect(toImmutableSet());
    if (rolesActual.contains(Role.ADMIN.name())) {
      return true;
    }
    ImmutableSet<String> rolesAcceptable =
        Arrays.stream(((RolesAllowed) clazz.getAnnotation(RolesAllowed.class)).value())
            .map(String::toUpperCase)
            .collect(toImmutableSet());
    Set<String> overlap = Sets.intersection(rolesActual, rolesAcceptable);
    return !overlap.isEmpty();
  }
}
