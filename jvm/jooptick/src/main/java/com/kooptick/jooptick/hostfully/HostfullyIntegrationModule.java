package com.kooptick.jooptick.hostfully;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.imp.ImpStepper;

public final class HostfullyIntegrationModule extends AbstractModule {
  @Provides
  ImmutableSet<ImpStepper> provideSteppers(HostfullyImpStepper stepper) {
    return ImmutableSet.of(stepper);
  }
}
