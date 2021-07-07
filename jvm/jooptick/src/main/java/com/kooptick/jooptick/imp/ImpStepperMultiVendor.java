package com.kooptick.jooptick.imp;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableMap.toImmutableMap;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.entity.imp.ImpTasklet;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class ImpStepperMultiVendor {
  private final ImmutableMap<Vendor, ImpStepper> stepperByVendor;

  @Inject
  ImpStepperMultiVendor(ImmutableSet<ImpStepper> steppers) {
    stepperByVendor = steppers.stream().collect(toImmutableMap(ImpStepper::vendor, (o) -> o));
  }

  public ImmutableList<ImpTasklet> getNextSteps(ImpTask imp) {
    checkState(stepperByVendor.containsKey(imp.request().vendor()), "unsupported vendor: %s", imp);
    return stepperByVendor.get(imp.request().vendor()).getNextSteps(imp);
  }
}
