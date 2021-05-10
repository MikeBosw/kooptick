package com.kooptick.jooptick.integration.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequestId;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.integration.JooptickImportExecutor;
import com.worthworth.scaffold.common.process.Shutdown;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.inject.Inject;

@Singleton
public final class JooptickHttpService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final AtomicBoolean unused = new AtomicBoolean(true);
  private final ScheduledExecutorService service;
  private final JooptickImportExecutor scheduler;
  private final Shutdown shutdown;

  @Inject
  JooptickHttpService(JooptickImportExecutor scheduler, Shutdown shutdown) {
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
    try {
      if (!unused.compareAndSet(true, false)) {
        logger.atSevere().log("this Jooptick instance has already serviced a request");
        return ImportSuccess.NON_SUCCESS;
      }
      logger.atInfo().log("import request received: %s", refreshRequestId);
      ImportSuccess result = scheduler.runRequest(refreshRequestId);
      logger.atInfo().log("import result: %s", result.name());
      return result;
    } finally {
      service.schedule(shutdown::initiate, 1, TimeUnit.SECONDS);
    }
  }
}
