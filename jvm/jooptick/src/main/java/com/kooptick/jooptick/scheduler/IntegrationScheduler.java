package com.kooptick.jooptick.scheduler;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.scheduler.entity.ImportRequestState;
import com.kooptick.jooptick.scheduler.entity.ImportStatus;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class IntegrationScheduler {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;

  @Inject
  IntegrationScheduler(Ktdb ktdb) {
    this.ktdb = ktdb;
  }

  public void start() {
    logger.atInfo().log("starting integration scheduler");
    final var allRequestState = ktdb.getAllImports();
    for (ImportRequestState requestState : allRequestState) {
      final var state = requestState.state();
      if (state.status() == ImportStatus.TERMINATED) {
        continue;
      }
      final var request = requestState.request();
    }
  }
}
