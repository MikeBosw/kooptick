package com.kooptick.jooptick.scheduler;

import com.google.common.flogger.FluentLogger;

public final class IntegrationScheduler {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public void start() {
    logger.atInfo().log("starting integration scheduler");
    throw new UnsupportedOperationException("not yet implemented");
  }
}
