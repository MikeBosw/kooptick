package com.kooptick.jooptick.scheduler;

import com.kooptick.jooptick.common.error.RateLimitException;

interface IntegrationStepper {
  IntegrationStep getNextStep(ImportTask task);

  interface IntegrationStep {
    ImportTask perform() throws RateLimitException;
  }
}
