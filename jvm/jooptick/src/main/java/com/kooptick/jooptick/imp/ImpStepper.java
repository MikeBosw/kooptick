package com.kooptick.jooptick.imp;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.entity.imp.ImpTasklet;
import com.kooptick.jooptick.entity.imp.OnceTaskletsCompleted;

public interface ImpStepper {
  Vendor vendor();

  NextSteps getNextSteps(ImpTask task);

  record NextSteps(
      ImmutableList<ImpTasklet> tasklets, OnceTaskletsCompleted onceTaskletsCompleted) {}
}
