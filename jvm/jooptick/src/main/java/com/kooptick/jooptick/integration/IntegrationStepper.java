package com.kooptick.jooptick.integration;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTasklet;

public interface IntegrationStepper {
  Vendor vendor();

  ImmutableList<ImportTasklet> getNextSteps(ImportTask task);
}
