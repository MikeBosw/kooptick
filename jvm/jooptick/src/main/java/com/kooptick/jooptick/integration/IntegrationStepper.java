package com.kooptick.jooptick.integration;

import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.integration.entity.ImportTask;

public interface IntegrationStepper {
  Vendor vendor();

  IntegrationStep getNextStep(ImportTask task);

  interface IntegrationStep {
    ImportTask perform() throws RateLimitException;
  }
}
