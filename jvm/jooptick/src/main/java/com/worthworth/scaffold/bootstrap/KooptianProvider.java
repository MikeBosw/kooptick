package com.worthworth.scaffold.bootstrap;

import com.kooptick.jooptick.entity.Kooptian;
import javax.inject.Inject;
import javax.ws.rs.container.ContainerRequestContext;
import org.glassfish.hk2.api.Factory;

/** Allows us to inject {@code @Context Kooptian kooptian} into HTTP endpoint methods. */
final class KooptianProvider implements Factory<Kooptian> {

  private final ContainerRequestContext context;

  @Inject
  KooptianProvider(ContainerRequestContext context) {
    this.context = context;
  }

  @Override
  public Kooptian provide() {
    return (Kooptian) context.getProperty("kooptian");
  }

  @Override
  public void dispose(Kooptian instance) {}
}
