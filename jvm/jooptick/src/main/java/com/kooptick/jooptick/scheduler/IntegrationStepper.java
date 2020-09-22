package com.kooptick.jooptick.scheduler;

import java.util.concurrent.Callable;

interface IntegrationStepper {
  Callable<ImportTask> getNextStep(ImportTask task);
}
