package com.bosworth.michael.common.id;

import com.google.inject.AbstractModule;

public final class IdModule extends AbstractModule {

  @Override
  protected void configure() {
    bind(IdGenerator.class).to(IdGeneratorImpl.class);
  }
}
