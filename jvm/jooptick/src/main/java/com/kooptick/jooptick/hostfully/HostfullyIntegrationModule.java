package com.kooptick.jooptick.hostfully;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.integration.IntegrationStepper;

public final class HostfullyIntegrationModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(HostfullyHttp.class).to(HostfullyHttpImpl.class);
  }

  @Provides
  ImmutableSet<IntegrationStepper> provideSteppers(HostfullyIntegrationStepper stepper) {
    return ImmutableSet.of(stepper);
  }
}
