package com.kooptick.fick.auth;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.base.Strings;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Sets;
import com.google.common.collect.Streams;
import java.util.Arrays;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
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
    Optional<JwtInfo> jwtInfoMaybe = getJwtInfo(context);
    if (jwtInfoMaybe.isEmpty()) {
      context.abortWith(Response.status(Response.Status.FORBIDDEN).entity("Forbidden.").build());
      return false;
    }
    ImmutableSet<String> rolesActual = getRolesFromJwt(jwtInfoMaybe.get());
    ImmutableSet<String> rolesAcceptable = getRolesAcceptable(clazz);
    Set<String> overlap = Sets.intersection(rolesActual, rolesAcceptable);
    context.setProperty("user", jwtInfoMaybe.get().user());
    return !overlap.isEmpty();
  }

  private Optional<JwtInfo> getJwtInfo(ContainerRequestContext context) {
    String header = context.getHeaders().getFirst("Authorization");
    if (Strings.nullToEmpty(header).isBlank()) {
      return Optional.empty();
    }
    return this.jwtParser.get().decodeHeader(header);
  }

  private ImmutableSet<String> getRolesFromJwt(JwtInfo jwtInfo) {
    return jwtInfo
        .roles()
        .stream()
        .map(role -> role.name().toUpperCase())
        .collect(toImmutableSet());
  }

  private ImmutableSet<String> getRolesAcceptable(Class clazz) {
    ImmutableSet<String> rolesAcceptable;
    if (!clazz.isAnnotationPresent(RolesAllowed.class)) {
      rolesAcceptable = ImmutableSet.of(Role.ADMIN.name().toUpperCase());
    } else {
      rolesAcceptable =
          Streams.concat(
                  Stream.of(Role.ADMIN.name()),
                  Arrays.stream(((RolesAllowed) clazz.getAnnotation(RolesAllowed.class)).value()))
              .map(String::toUpperCase)
              .collect(toImmutableSet());
    }
    return rolesAcceptable;
  }
}
