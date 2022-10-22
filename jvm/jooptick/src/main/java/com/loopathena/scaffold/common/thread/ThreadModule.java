package com.loopathena.scaffold.common.thread;

import com.google.inject.AbstractModule;
import com.google.inject.assistedinject.FactoryModuleBuilder;

public final class ThreadModule extends AbstractModule {

  @Override
  protected void configure() {
    install(
        new FactoryModuleBuilder()
            .implement(RateLimit.class, RateLimit.class)
            .build(RateLimit.Factory.class));
  }
}
