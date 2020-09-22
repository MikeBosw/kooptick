package com.kooptick.jooptick.scheduler;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.scheduler.entity.ImportRequest;
import com.kooptick.jooptick.scheduler.entity.ImportRequestState;
import com.kooptick.jooptick.scheduler.entity.ImportState;
import com.kooptick.jooptick.scheduler.entity.ImportStatus;
import java.util.List;
import java.util.concurrent.ConcurrentNavigableMap;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class IntegrationScheduler {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;
  private final ConcurrentNavigableMap<ImportRequest, ImportTask> stateByRequest;
  private final ExecutorService importExecutor;
  private final ScheduledExecutorService requestPoller;

  @Inject
  IntegrationScheduler(Ktdb ktdb) {
    this.ktdb = ktdb;
    this.stateByRequest = new ConcurrentSkipListMap<>();
    AtomicInteger importThreadCount = new AtomicInteger();
    this.importExecutor =
        Executors.newFixedThreadPool(
            8,
            r -> {
              var t = new Thread(r);
              t.setName("import-runner-%d".formatted(importThreadCount.incrementAndGet()));
              t.setDaemon(true);
              return t;
            });
    this.requestPoller =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("request-poller");
              t.setDaemon(true);
              return t;
            });
  }

  public void start() {
    logger.atInfo().log("starting integration scheduler");
    runImportsForever();
    pollRequestsForever();
  }

  private void runImportsForever() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  private void pollRequestsForever() {
    this.requestPoller.scheduleWithFixedDelay(
        () -> {
          try {
            pollRequests();
          } catch (Exception e) {
            logger.atSevere().withCause(e).log("ktdb request poll failed, busy-waiting for 30s");
            try {
              Thread.sleep(30);
            } catch (InterruptedException interruptedException) {
              Thread.currentThread().interrupt();
              logger.atInfo().withCause(e).log(
                  "while busy-waiting in response to a ktdb request poll failure, was interrupted");
            }
          }
        },
        0,
        1,
        TimeUnit.SECONDS);
  }

  private void pollRequests() {
    final List<ImportRequestState> allImports = ktdb.getAllImports();
    for (ImportRequestState integration : allImports) {
      if (integration.state().status() == ImportStatus.TERMINATED) {
        continue;
      }
      if (integration.request().vendor() != Vendor.HOSTFULLY) {
        logger.atSevere().log(
            "found a non-Hostfully import request, which will be ignored: %s", integration);
        continue;
      }
      enqueue(integration.request(), integration.state());
    }
  }

  private void enqueue(ImportRequest request, ImportState state) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);
    this.stateByRequest.putIfAbsent(
        request, new ImportTask(ImportTask.Status.AVAILABLE, request, state));
  }
}
