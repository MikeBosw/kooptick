package com.kooptick.jooptick.service.echo;

import com.google.inject.AbstractModule;

public final class EchoServiceModule extends AbstractModule {

  @Override
  protected void configure() {
    bind(EchoStorage.class).to(EchoStorageInMemory.class);
  }
}
