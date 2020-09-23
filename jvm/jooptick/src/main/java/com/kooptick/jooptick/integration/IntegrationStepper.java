package com.kooptick.jooptick.integration;

import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.integration.entity.ImportTask;

interface IntegrationStepper {
  IntegrationStep getNextStep(ImportTask task);

  interface IntegrationStep {
    ImportTask perform() throws RateLimitException;
  }
}
