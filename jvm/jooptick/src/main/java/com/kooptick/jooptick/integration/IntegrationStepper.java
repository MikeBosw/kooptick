package com.kooptick.jooptick.integration;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.integration.entity.ImportTask;
import com.kooptick.jooptick.integration.entity.ImportTasklet;

public interface IntegrationStepper {
  Vendor vendor();

  ImmutableList<ImportTasklet> getNextSteps(ImportTask task);
}
