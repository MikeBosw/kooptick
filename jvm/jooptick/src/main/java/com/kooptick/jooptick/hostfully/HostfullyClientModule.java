package com.kooptick.jooptick.hostfully;

import com.google.inject.AbstractModule;

public final class HostfullyClientModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(HostfullyHttp.class).to(HostfullyHttpImpl.class);
    bind(HostfullyClient.class).to(HostfullyClientDemoInterceptor.class);
  }
}
