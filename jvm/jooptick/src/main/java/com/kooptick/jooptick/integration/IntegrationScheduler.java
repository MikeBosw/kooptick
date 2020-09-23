package com.kooptick.jooptick.integration;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.error.HumanReadableException;
import com.kooptick.jooptick.common.error.MichaelException;
import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.common.time.WallClock;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.integration.entity.ImportRequest;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
import com.kooptick.jooptick.integration.entity.ImportTask;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.kooptian.KooptianNotifier;
import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class IntegrationScheduler {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final int IMPORT_RUNNER_COUNT = 8;
  private final Ktdb ktdb;
  private final ConcurrentSkipListMap<ImportRequest, ImportTask> stateByRequest;
  private final ExecutorService importExecutor;
  private final ScheduledExecutorService requestPoller;
  private final ImmutableMap<Vendor, IntegrationStepper> stepperByVendor;
  private final KooptianNotifier kooptianNotifier;
  private final AdminNotifier adminNotifier;
  private final WallClock clock;

  @Inject
  IntegrationScheduler(
      Ktdb ktdb,
      ImmutableSet<IntegrationStepper> steppers,
      KooptianNotifier kooptianNotifier,
      AdminNotifier adminNotifier,
      WallClock clock) {
    this.ktdb = ktdb;
    this.stepperByVendor =
        ImmutableMap.copyOf(
            steppers.stream().collect(Collectors.toMap(IntegrationStepper::vendor, s -> s)));
    this.kooptianNotifier = kooptianNotifier;
    this.adminNotifier = adminNotifier;
    this.clock = clock;
    this.stateByRequest = new ConcurrentSkipListMap<>();
    AtomicInteger importThreadCount = new AtomicInteger();
    this.importExecutor =
        Executors.newFixedThreadPool(
            IMPORT_RUNNER_COUNT,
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
    // the reason to avoid busy-waiting is that we use up resources unnecessarily, but I don't think
    // we actually are doing that, so let's busy-wait, 'cuz that's conceptually a lot simpler than
    // setting up a wait-notify mechanism.
    for (int i = 0; i < IMPORT_RUNNER_COUNT; i++) {
      this.importExecutor.submit(
          () -> {
            while (true) {
              try {
                var availableTaskMaybe = claimAvailableTask();
                if (availableTaskMaybe.isEmpty()) {
                  //noinspection BusyWait
                  Thread.sleep(100);
                  continue;
                }
                var task = availableTaskMaybe.get();
                var updatedTask = iterate(task);
                if (task.importState().equals(updatedTask.importState())) {
                  logger.atWarning().log(
                      "%s: was unable to progress on this, perhaps we hit a rate limit?", task);
                }
                if (updatedTask.importState().status() == ImportStatus.TERMINATED) {
                  stateByRequest.remove(updatedTask.request());
                } else {
                  stateByRequest.replace(updatedTask.request(), updatedTask);
                }
                //noinspection BusyWait
                Thread.sleep(10);
              } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                logger.atInfo().log("terminating import worker because thread was interrupted");
                break;
              }
            }
          });
    }
  }

  /** Performs the next step this task needs and then updates that task in the database. */
  private ImportTask iterate(ImportTask task) {
    try {
      var stepper = getIntegrationStepper(task.request().vendor());
      var updatedTask = stepper.getNextStep(task).perform();
      if (!task.importState().equals(updatedTask.importState())) {
        persistPersistently(updatedTask);
      }
      return updatedTask;
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to iterate on task %s", task);
      var failedTask =
          task.withAvailability(ImportTask.Availability.AVAILABLE)
              .withImportState(
                  task.importState()
                      .withFailure(
                          "%s: %s: %s"
                              .formatted(
                                  e.getClass(),
                                  e.getMessage(),
                                  Throwables.getStackTraceAsString(e))));
      if (e instanceof MichaelException me) {
        adminNotifier.tell(me.getKey(), me.getDetail());
      } else if (e instanceof RateLimitException re) {
        logger.atWarning().withCause(e).log("task %s got rate-limited", task);
        return persistPersistently(task.withHiatus(re.getWhenToRetry()));
      } else if (failedTask.failures().size() >= 3 || e instanceof HumanReadableException) {
        // human-readable exceptions are intended to stop the import and require some action on the
        // part of the Kooptian
        if (e instanceof HumanReadableException he) {
          kooptianNotifier.tell(task.request().kooptian(), he.getMessage());
        }
        return persistPersistently(
            task.withImportState(
                task.importState().withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED)));
      } else {
        // we haven't reached the max number of failures, and the error does not require Kooptian
        // intervention. add a sleep to the task in case this failure is caused by some outage.
        return persistPersistently(task.withHiatus(clock.rightNow().plus(Duration.ofSeconds(15))));
      }
      return task;
    }
  }

  private IntegrationStepper getIntegrationStepper(Vendor vendor) {
    var stepper = stepperByVendor.get(vendor);
    if (stepper != null) {
      return stepper;
    } else {
      throw new UnsupportedOperationException("Vendor %s is not supported".formatted(vendor));
    }
  }

  private ImportTask persistPersistently(ImportTask task) {
    while (true) {
      try {
        ktdb.updateImport(task.importState());
        break;
      } catch (Exception exception) {
        logger.atSevere().withCause(exception).log(
            "was unable to persist %s to ktdb; this will be retried until it works", task);
        try {
          //noinspection BusyWait
          Thread.sleep(10000);
        } catch (InterruptedException interruptedException) {
          throw new RuntimeException(interruptedException);
        }
      }
    }
    return task;
  }

  private Optional<ImportTask> claimAvailableTask() {
    final var tasksAvailableMaybe =
        stateByRequest.values().stream()
            .filter(e -> e.taskAvailability() == ImportTask.Availability.AVAILABLE)
            .filter(e -> e.waitUntil().map(t -> clock.rightNow().compareTo(t) > 0).orElse(true))
            .collect(toImmutableSet());
    Optional<ImportTask> result = Optional.empty();
    for (ImportTask taskAvailable : tasksAvailableMaybe) {
      var taskClaimed = taskAvailable.withAvailability(ImportTask.Availability.CLAIMED);
      final var old =
          Objects.requireNonNull(stateByRequest.replace(taskClaimed.request(), taskClaimed));
      if (old.taskAvailability() == ImportTask.Availability.AVAILABLE
          && old.importState().status() != ImportStatus.TERMINATED) {
        // we got it
        result =
            Optional.of(
                taskClaimed.withImportState(
                    taskClaimed
                        .importState()
                        .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.IN_PROGRESS)));
        break;
      }
    }
    return result;
  }

  private void pollRequestsForever() {
    // if polling the database every 50 ms turns out to be expensive then let's add a Hasura Action.
    // the reason to avoid busy-waiting is that we use up resources unnecessarily, but I don't think
    // we actually are doing that, so let's busy-wait, 'cuz that's a lot conceptually simpler than
    // setting up a wait-notify mechanism.
    this.requestPoller.scheduleWithFixedDelay(
        () -> {
          try {
            pollRequests();
          } catch (Exception e) {
            logger.atSevere().withCause(e).log("ktdb request poll failed, pausing for 30s");
            try {
              Thread.sleep(Duration.ofSeconds(30).toMillis());
            } catch (InterruptedException interruptedException) {
              throw new RuntimeException(interruptedException);
            }
          }
        },
        0,
        50,
        TimeUnit.MILLISECONDS);
  }

  private void pollRequests() {
    final List<ImportRequestState> allImports = ktdb.getLiveImports();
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
    this.stateByRequest.putIfAbsent(request, new ImportTask(request, state));
  }
}
