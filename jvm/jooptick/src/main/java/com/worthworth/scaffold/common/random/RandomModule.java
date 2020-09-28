package com.worthworth.scaffold.common.random;

import com.google.inject.AbstractModule;

public final class RandomModule extends AbstractModule {

  @Override
  protected void configure() {
    bind(Random.class).toInstance(Math::random);
  }
}
