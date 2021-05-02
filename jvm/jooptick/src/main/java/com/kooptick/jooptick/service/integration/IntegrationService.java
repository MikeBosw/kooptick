package com.kooptick.jooptick.service.integration;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequestId;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.integration.IntegrationExecutor;
import com.worthworth.scaffold.common.process.Shutdown;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;

@Singleton
public final class IntegrationService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ScheduledExecutorService service;
  private final IntegrationExecutor scheduler;
  private final Shutdown shutdown;

  @Inject
  IntegrationService(IntegrationExecutor scheduler, Shutdown shutdown) {
    this.scheduler = scheduler;
    this.shutdown = shutdown;
    service =
        new ScheduledThreadPoolExecutor(
            1,
            (r) -> {
              Thread t = new Thread(r);
              t.setDaemon(true);
              return t;
            });
    shutdown.addCeremony("halt %s".formatted(scheduler), scheduler::stop);
  }

  public ImportSuccess run(ImportRefreshRequestId refreshRequestId) {
    logger.atInfo().log("import refresh request %s: %s", refreshRequestId);
    ImportSuccess result = scheduler.runRequest(refreshRequestId);
    logger.atInfo().log("import refresh result: %s", result.name());
    logger.atInfo().log("will initiate shutdown in 3 seconds");
    service.schedule(shutdown::initiate, 3, TimeUnit.SECONDS);
    return result;
  }
}
