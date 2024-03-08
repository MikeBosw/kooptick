package com.kooptick.jooptick.hostfully;

import com.google.inject.AbstractModule;

public final class HostfullyClientSimulatedModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(HostfullyHttp.class).to(HostfullyHttpSimulatedImpl.class);
    bind(HostfullyClient.class).to(HostfullyClientImpl.class);
  }
}
