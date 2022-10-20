package com.worthworth.scaffold.common.id;

import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import java.util.UUID;
import javax.inject.Singleton;

public final class IdModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(IdGenerator.class).to(IdGeneratorImpl.class);
  }

  @Provides
  @Singleton
  UuidSource uuidSource() {
    return UUID::randomUUID;
  }
}
