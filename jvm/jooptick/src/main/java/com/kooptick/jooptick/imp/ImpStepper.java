package com.kooptick.jooptick.imp;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.entity.imp.ImpTasklet;

public interface ImpStepper {
  Vendor vendor();

  ImmutableList<ImpTasklet> getNextSteps(ImpTask task);
}
