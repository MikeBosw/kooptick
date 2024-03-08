package com.kooptick.jooptick.demo;

import com.google.inject.AbstractModule;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;

public class HostfullyDemoModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(HostfullyDemoBlobProvider.class).to(HostfullyDemoBlobProviderImpl.class);
  }
}
