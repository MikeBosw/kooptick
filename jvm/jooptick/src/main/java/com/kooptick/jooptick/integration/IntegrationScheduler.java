package com.kooptick.jooptick.integration;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Iterables;
import com.google.common.collect.Maps;
import com.google.common.collect.Ordering;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.event.ImportTerminated;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.integration.ImportRequest;
import com.kooptick.jooptick.entity.integration.ImportRequestState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTask.TaskAvailability;
import com.kooptick.jooptick.entity.integration.ImportTasklet;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import com.kooptick.jooptick.notify.kooptian.KooptianNotifier;
import com.worthworth.scaffold.common.error.HumanReadableException;
import com.worthworth.scaffold.common.error.MichaelException;
import com.worthworth.scaffold.common.error.RateLimitException;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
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
  private static final int MAX_TASK_FAILURES = 16;
  private final Ktdb db;
  private final ConcurrentMap<ImportRequest, PersistableImportState> stateToPersistByRequest;
  private final ConcurrentSkipListMap<ImportRequest, ImportTask> taskByRequest;
  private final ExecutorService importExecutor;
  private final ExecutorService importSaver;
  private final ScheduledExecutorService requestPoller;
  private final ImmutableMap<Vendor, IntegrationStepper> stepperByVendor;
  private final KooptianNotifier kooptianNotifier;
  private final AdminNotifier adminNotifier;
  private final WallClock clock;
  private final ConcurrentLinkedQueue<Future<?>> loops;
  private final EventBus bus;
  private final VendorFetchScheduler vendorScheduler;

  // this is to address some race condition I haven't yet sorted out where dead tasklets are
  // resurrected by other tasklets.
  private final ConcurrentMap<UUID, Boolean> taskletTerminatedById = Maps.newConcurrentMap();
  // this is to satisfy me that no two threads are claiming the same tasklet at the same time
  private final ConcurrentMap<UUID, String> taskletOwnerById = Maps.newConcurrentMap();

  @Inject
  IntegrationScheduler(
      Ktdb ktdb,
      ImmutableSet<IntegrationStepper> steppers,
      KooptianNotifier kooptianNotifier,
      AdminNotifier adminNotifier,
      WallClock clock,
      EventBus bus,
      VendorFetchScheduler vendorScheduler) {
    this.db = ktdb;
    this.stepperByVendor =
        ImmutableMap.copyOf(
            steppers.stream().collect(Collectors.toMap(IntegrationStepper::vendor, s -> s)));
    this.kooptianNotifier = kooptianNotifier;
    this.adminNotifier = adminNotifier;
    this.clock = clock;
    this.bus = bus;
    this.vendorScheduler = vendorScheduler;
    this.taskByRequest = new ConcurrentSkipListMap<>();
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
    stateToPersistByRequest = Maps.newConcurrentMap();
    importSaver =
        Executors.newSingleThreadExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("import-persistence-runner");
              t.setDaemon(false);
              return t;
            });
    loops = new ConcurrentLinkedQueue<>();
  }

  public void start() {
    logger.atInfo().log("initializing");
    runImportsForever();
    pollRequestsForever();
    persistForever();
  }

  @SuppressWarnings("BusyWait")
  private void runImportsForever() {
    // the reason to avoid busy-waiting is that we use up resources unnecessarily, but I don't think
    // we actually are doing that, so let's busy-wait, 'cuz that's conceptually a lot simpler than
    // setting up a wait-notify mechanism.
    for (int i = 0; i < IMPORT_RUNNER_COUNT; i++) {
      int workerId = i + 1;
      Future<?> loop =
          this.importExecutor.submit(
              () -> {
                while (true) {
                  try {
                    var taskMaybe = claimAvailableUnterminatedTask();
                    if (taskMaybe.isEmpty()) {
                      // there are no imports pending.
                      Thread.sleep(100);
                      continue;
                    }
                    ImportTask unpruned = taskMaybe.get();

                    // this is a terrible hack to get past some race condition where tasklets are
                    // resurrecting other, already terminated tasklets.
                    ImmutableSet<ImportTasklet> toDrop =
                        unpruned.tasklets().stream()
                            .filter(t -> taskletTerminatedById.getOrDefault(t.id(), false))
                            .collect(toImmutableSet());
                    ImportTask task = unpruned.withoutTasklets(toDrop);
                    boolean replaced = taskByRequest.replace(unpruned.request(), unpruned, task);
                    if (!replaced) {
                      logger.atSevere().log(
                          "%s tried to prune tasklets of task %s, but would have overwritten"
                              + " something; will do nothing",
                          Thread.currentThread().getName(), task.request().id());
                      taskByRequest.computeIfPresent(
                          task.request(), (r, t) -> t.withAvailability(TaskAvailability.AVAILABLE));
                      continue;
                    }

                    if (!task.tasklets().equals(unpruned.tasklets())) {
                      logger.atWarning().atMostEvery(1, TimeUnit.SECONDS).log(
                          "%s: pruned a terminated tasklet; had %s, now: %s",
                          Thread.currentThread().getName(), task.tasklets(), unpruned.tasklets());
                    }

                    if (task.tasklets().isEmpty()) {
                      // This import is waiting for us to give it its next batch of tasklets.
                      ImmutableList.Builder<ImportTasklet> nextStepsBuilder =
                          ImmutableList.builder();
                      try {
                        nextStepsBuilder.addAll(
                            getIntegrationStepper(task.request().vendor()).getNextSteps(task));
                      } catch (RuntimeException e) {
                        logger.atSevere().withCause(e).log(
                            "could not determine next steps for task %s", task);
                      }
                      ImmutableList<ImportTasklet> nextSteps = nextStepsBuilder.build();
                      logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                          "%s computed next steps for task %s: %s",
                          Thread.currentThread().getName(),
                          task.importState().requestId(),
                          nextSteps);
                      ImportTask taskWithNextSteps =
                          taskByRequest.compute(
                              task.request(),
                              (r, t) -> {
                                if (t != null) {
                                  if (!t.tasklets().isEmpty()) {
                                    logger.atWarning().atMostEvery(1, TimeUnit.SECONDS).log(
                                        "%s expected empty tasklets, found: %s",
                                        Thread.currentThread().getName(), t.tasklets());
                                    return t;
                                  }
                                  return t.withTasklets(nextSteps)
                                      .withAvailability(TaskAvailability.AVAILABLE);
                                }
                                return task.withTasklets(nextSteps)
                                    .withAvailability(TaskAvailability.AVAILABLE);
                              });
                      if (!taskWithNextSteps.tasklets().equals(nextSteps)) {
                        logger.atWarning().atMostEvery(1, TimeUnit.SECONDS).log(
                            "%s failed to update next steps; task instead is: %s",
                            Thread.currentThread().getName(), taskWithNextSteps);
                      }
                      Thread.sleep(10);
                      continue;
                    }
                    var taskletMaybe =
                        task.tasklets().stream().filter(t -> t.owner().isEmpty()).findAny();
                    if (taskletMaybe.isEmpty()) {
                      logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                          "waiting for task %s to have tasklets available; tasklet owners are: %s",
                          task.importState().requestId(),
                          task.tasklets().stream()
                              .map(t -> "%s (%s): %s".formatted(t.id(), t.name(), t.owner()))
                              .collect(toImmutableSet()));
                      // This import is waiting for its remaining tasklet(s) to complete.
                      taskByRequest.computeIfPresent(
                          task.request(), (r, t) -> t.withAvailability(TaskAvailability.AVAILABLE));
                      Thread.sleep(10);
                      continue;
                    }

                    var tasklet = taskletMaybe.get();
                    runImport(task, tasklet);
                    Thread.sleep(10);
                  } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    logger.atInfo().log(
                        "terminating import worker %s because thread was interrupted", workerId);
                    break;
                  } catch (Exception e) {
                    logger.atSevere().withCause(e).log(
                        "CRITICAL FAILURE; an exception interrupted task worker %s",
                        Thread.currentThread());
                  }
                }
              });
      loops.add(loop);
    }
  }

  private void runImport(ImportTask importTask, ImportTasklet tasklet) {
    var request = importTask.request();
    /*
     Claim the tasklet, but make its parent available again.
     This part is delicate and suspect and susceptible to race conditions.
     A replace is safe, I argue, because nobody else will operate on this task while it's OWNED.
    */
    logger.atInfo().log("%s claiming tasklet %s", Thread.currentThread().getName(), tasklet.id());
    ImportTask claimAttempt =
        taskByRequest.compute(
            request,
            (ignored, task) -> {
              if (task == null) {
                // we finished the whole task already, somehow.
                return null;
              }
              var target = task.tasklets().stream().filter(t -> t.id() == tasklet.id()).findFirst();
              if (target.isEmpty()) {
                // another thread completed this tasklet, somehow.
                return task;
              }
              if (target.get().owner().isPresent()) {
                // another thread snagged this tasklet, somehow.
                return task;
              }
              // the task is AVAILABLE and the tasklet is not owned; we can claim it.
              return task.withAvailability(TaskAvailability.AVAILABLE)
                  .withTaskletUpdated(tasklet.withOwner(Thread.currentThread().getName()));
            });
    if (claimAttempt == null) {
      return;
    }
    boolean gotIt =
        claimAttempt.tasklets().stream()
            .filter(t -> t.id().equals(tasklet.id()))
            .findFirst()
            .flatMap(ImportTasklet::owner)
            .map(o -> o.id().equals(Thread.currentThread().getName()))
            .orElse(false);
    if (!gotIt) {
      return;
    }
    String owner = taskletOwnerById.put(tasklet.id(), Thread.currentThread().getName());
    if (owner != null) {
      logger.atSevere().log(
          "%s: tasklet %s thinks it is claimed by me, but it seems to be claimed by %s: %s",
          Thread.currentThread(), tasklet.id(), owner, tasklet);
    }
    // This thread will now be occupied by running the tasklet.
    var transformation = runTasklet(request, tasklet);
    // Assuming the task hasn't already been terminated, let's now update it.
    ImportTask ourTaskUpdate =
        taskByRequest.computeIfPresent(
            request,
            (r, t) -> {
              ImportTask result = transformation.transform(t);
              if (result.importState().status() == ImportStatus.TERMINATED
                  && result.waitUntil().orElse(Instant.MIN).isBefore(clock.rightNow())) {
                logger.atInfo().log(
                    "pausing successful import for %s minutes",
                    SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES.get());
                return result.withHiatus(
                    clock
                        .rightNow()
                        .plus(
                            Duration.ofMinutes(
                                SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES.get())));
              }
              return result;
            });
    // Let the import persistence thread know there's something new to persist.
    if (ourTaskUpdate != null) {
      var ourStateUpdate = ourTaskUpdate.importState();
      stateToPersistByRequest.compute(
          request,
          (ignored, latestState) -> {
            ImportState otherState;
            if (latestState == null) {
              otherState = null;
            } else {
              otherState = latestState.state();
            }
            if (otherState == null || ourStateUpdate.version() > otherState.version()) {
              return new PersistableImportState(ourStateUpdate, false);
            }
            return latestState;
          });
      if (ourTaskUpdate.importState().status() == ImportStatus.TERMINATED) {
        logger.atInfo().log("import terminated: %s", ourTaskUpdate.importState());
        bus.post(new ImportTerminated(ourTaskUpdate));
      }
    }
    logger.atInfo().log(
        "%s ceased tasklet %s; status = %s; new state for task: [%s]",
        Thread.currentThread().getName(),
        tasklet.id(),
        ourTaskUpdate == null
            ? "terminated"
            : ourTaskUpdate.tasklets().stream()
                .filter(t -> t.id().equals(tasklet.id()))
                .findFirst()
                .map(ImportTasklet::owner)
                .map(o -> o.map(v -> "owner=%s".formatted(v.id())).orElse("<no owner>"))
                .orElse("gone"),
        ourTaskUpdate == null
            ? "gone"
            : ourTaskUpdate.tasklets().stream()
                .map(l -> "%s: %s".formatted(l.id(), l.owner()))
                .collect(Collectors.joining(" | ")));
  }

  /** Performs the next step this task needs. Does not update the task's status in the database. */
  private ImportTaskTransformer runTasklet(ImportRequest request, ImportTasklet tasklet) {
    logger.atInfo().log(
        "%s is running tasklet %s", Thread.currentThread().getName(), tasklet.name());
    ImportTasklet.ImportStateTransformer transformer;
    try {
      transformer = tasklet.step().prepareTransformation();
      taskletTerminatedById.put(tasklet.id(), true);
    } catch (Exception e) {
      if (e instanceof MichaelException me) {
        adminNotifier.tell(me.getKey(), me.getDetail());
      } else if (e instanceof HumanReadableException he) {
        // human-readable exceptions are intended to stop the import and require some action.
        kooptianNotifier.tell(request.kooptian(), he.getMessage());
      } else {
        logger.atSevere().withCause(e).log(
            "failed to iterate on import request %s, tasklet %s", request, tasklet);
      }
      Instant whenToRetry;
      if (e instanceof RateLimitException re) {
        logger.atWarning().log("tasklet %s got rate-limited", tasklet);
        whenToRetry = re.getWhenToRetry();
      } else {
        whenToRetry = clock.rightNow().plus(Duration.ofSeconds(15));
      }
      return (t) -> {
        var hiatus = Ordering.natural().max(t.waitUntil().orElse(whenToRetry), whenToRetry);
        String errorDetail =
            e instanceof HumanReadableException he
                ? he.getMessage()
                : "%s: %s: %s"
                    .formatted(e.getClass(), e.getMessage(), Throwables.getStackTraceAsString(e));
        var importState = t.importState().withFailure(errorDetail);
        if (t.failures().size() >= MAX_TASK_FAILURES || e instanceof HumanReadableException) {
          adminNotifier.tell(
              createFailureNotificationKey(request),
              "%s failure: %s".formatted(request.toString(), errorDetail));
          taskletTerminatedById.put(tasklet.id(), true);
          return t.withImportState(
                  importState.withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED))
              .withTaskletRemoved(tasklet);
        } else {
          return t.withImportState(importState)
              .withHiatus(hiatus)
              .withTaskletUpdated(tasklet.withNoOwner());
        }
      };
    } finally {
      String owner = taskletOwnerById.remove(tasklet.id());
      if (!Thread.currentThread().getName().equals(owner)) {
        logger.atSevere().log(
            "%s: tasklet %s thinks it is claimed by %s, seems to also be claimed by %s, and"
                + " was being run by me: %s",
            Thread.currentThread().getName(), tasklet.id(), tasklet.owner(), owner, tasklet);
      }
    }
    return task -> {
      if (task.importState().status() == ImportStatus.TERMINATED) {
        logger.atFine().log(
            "import request %s is terminated; dropping tasklet %s", request, tasklet);
        return task;
      }
      ImportState newImportState;
      try {
        newImportState = transformer.transform(task);
      } catch (Exception e) {
        // an exception here is indicative of a bug. abort.
        logger.atSevere().withCause(e).log("%s: %s failed to update task state", request, tasklet);
        var errorDetail =
            "tasklet %s's transform threw a %s: %s: %s"
                .formatted(
                    tasklet.name(),
                    e.getClass(),
                    e.getMessage(),
                    Throwables.getStackTraceAsString(e));
        adminNotifier.tell(
            NotificationKey.of(
                "import tasklet for %s failed to transform task state"
                    .formatted(request.kooptian().username())),
            errorDetail);
        taskletTerminatedById.put(tasklet.id(), true);
        return task.withImportState(
                task.importState()
                    .withFailure(errorDetail)
                    .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED))
            .withTaskletRemoved(tasklet);
      }
      logger.atInfo().log("return task with tasklet %s removed", tasklet.id());
      taskletTerminatedById.put(tasklet.id(), true);
      return task.withImportState(newImportState).withTaskletRemoved(tasklet);
    };
  }

  @VisibleForTesting
  static NotificationKey createFailureNotificationKey(ImportRequest request) {
    return NotificationKey.of(
        "import %s failed for %s".formatted(request.id().value(), request.kooptian().username()));
  }

  private IntegrationStepper getIntegrationStepper(Vendor vendor) {
    var stepper = stepperByVendor.get(vendor);
    if (stepper != null) {
      return stepper;
    } else {
      throw new UnsupportedOperationException("Vendor %s is not supported".formatted(vendor));
    }
  }

  @SuppressWarnings("BusyWait")
  private void persistForever() {
    loops.add(
        this.importSaver.submit(
            () -> {
              while (true) {
                try {
                  for (Map.Entry<ImportRequest, PersistableImportState> entry :
                      stateToPersistByRequest.entrySet()) {
                    ImportRequest importRequest = entry.getKey();
                    PersistableImportState pis = entry.getValue();
                    ImportState stateToPersist = pis.state();
                    if (!pis.persisted()) {
                      persistPersistently(stateToPersist);
                      // mark this state as persisted (if it's still the latest state... else no-op)
                      stateToPersistByRequest.compute(
                          importRequest,
                          (ignored, someState) -> {
                            if (someState == null) {
                              return pis.withPersisted();
                            }
                            if (stateToPersist.version() >= someState.state().version()) {
                              return pis.withPersisted();
                            }
                            return someState;
                          });
                    }
                  }
                  Thread.sleep(100);
                } catch (InterruptedException e) {
                  Thread.currentThread().interrupt();
                  logger.atInfo().log(
                      "terminating import persistence loop because it was interrupted");
                  break;
                }
              }
            }));
  }

  /**
   * Persists this task if its last-persisted state is older than its current state. Blocks forever.
   */
  @SuppressWarnings("BusyWait")
  private void persistPersistently(ImportState importState) throws InterruptedException {
    while (true) {
      try {
        db.updateImport(importState);
        break;
      } catch (Exception exception) {
        logger.atSevere().withCause(exception).log(
            "was unable to persist %s to ktdb; this will be retried until it works", importState);
        Thread.sleep(10000);
      }
    }
  }

  private Optional<ImportTask> claimAvailableUnterminatedTask() {
    final var tasksAvailableMaybe =
        taskByRequest.values().stream()
            .filter(e -> e.availability() == TaskAvailability.AVAILABLE)
            .filter(e -> e.importState().status() != ImportStatus.TERMINATED)
            .filter(e -> e.waitUntil().map(t -> clock.rightNow().compareTo(t) > 0).orElse(true))
            .collect(toImmutableSet());
    Optional<ImportTask> result = Optional.empty();
    for (ImportTask taskAvailable : tasksAvailableMaybe) {
      var taskClaimAttempted = taskAvailable.withAvailability(TaskAvailability.CLAIMED);
      final var taskClaimResult =
          taskByRequest.computeIfPresent(
              taskAvailable.request(),
              (r, t) -> {
                if (t == taskAvailable && t.availability() == TaskAvailability.AVAILABLE) {
                  return taskClaimAttempted;
                }
                return t;
              });
      if (taskClaimResult == taskClaimAttempted) {
        // we got it
        ImportTask task =
            taskClaimAttempted.withImportState(
                taskClaimAttempted
                    .importState()
                    .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.IN_PROGRESS));
        boolean replaced = taskByRequest.replace(task.request(), taskClaimAttempted, task);
        if (!replaced) {
          throw new RuntimeException(
              "%s updated task %s to in-progress, but overwrote something! shouldn't have happened"
                  .formatted(Thread.currentThread().getName(), task.request().id()));
        }
        result = Optional.of(task);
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
    loops.add(
        this.requestPoller.scheduleWithFixedDelay(
            () -> {
              try {
                pollRequests();
              } catch (Exception e) {
                logger.atSevere().withCause(e).log("ktdb request poll failed, pausing for 30s");
                try {
                  Thread.sleep(Duration.ofSeconds(30).toMillis());
                } catch (InterruptedException ie) {
                  Thread.currentThread().interrupt();
                  logger.atInfo().withCause(ie).log(
                      "request poller was interrupted; shutting it down");
                  this.requestPoller.shutdown();
                }
              }
            },
            0,
            50,
            TimeUnit.MILLISECONDS));
  }

  private void pollRequests() {
    final List<ImportRequestState> incomplete = db.getLiveImports();
    final List<ImportRequestState> stale =
        db.getImportsTerminatedBefore(
            clock.ago(
                Duration.ofMinutes(SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES.get() + 1)));
    final ImmutableList<ImportRequestState> allToRerunEventually =
        db.getImportsTerminatedBefore(clock.rightNow().plus(Duration.ofMinutes(1)));
    logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log(
        "%s imports to re-run in total; %s are new or already running or incomplete; %s are ready"
            + " to re-run now",
        allToRerunEventually.size(), incomplete.size(), stale.size());
    assert (incomplete.stream().allMatch(i -> i.state().status() != ImportStatus.TERMINATED));
    assert (stale.stream().allMatch(i -> i.state().status() == ImportStatus.TERMINATED));
    Iterable<ImportRequestState> allRunnableImports = Iterables.concat(incomplete, stale);
    for (ImportRequestState importFromDb : allRunnableImports) {
      if (importFromDb.request().vendor() != Vendor.HOSTFULLY) {
        logger.atSevere().log(
            "found a non-Hostfully import request, which will be ignored: %s", importFromDb);
        continue;
      }
      boolean isRerun = importFromDb.succeededEver();
      if (isRerun && importFromDb.request().kooptian().role().trim().equalsIgnoreCase("admin")) {
        // for testing purposes, let's allow admins to reuse other people's keys. but let's NOT run
        // side-by-side integrations for the same API key. no need to bury ourselves in logging.
        continue;
      }
      if (importFromDb.lastImportAttempt().isPresent()
          && importFromDb.lastVendorFetch().isPresent()) {
        Instant lastImport = importFromDb.lastImportAttempt().get();
        Instant lastFetch = importFromDb.lastVendorFetch().get();
        boolean tooSoonToFetch =
            !vendorScheduler.hasPermissionToFetch(
                importFromDb.request().credentialsHostfully().orElseThrow());
        if (tooSoonToFetch) {
          if (lastImport.isAfter(lastFetch)) {
            // we are not going to fetch new vendor data and we already incorporated the latest data
            // successfully. skip this import until it's time to fetch from the vendor again.
            continue;
          }
        }
      }
      PersistableImportState persistableState =
          stateToPersistByRequest.compute(
              importFromDb.request(),
              (ignored, stateInMem) -> {
                if (stateInMem == null
                    || stateInMem.state().version() <= importFromDb.state().version()) {
                  // the database knows more than we do; mark what we know as persisted already.
                  return new PersistableImportState(importFromDb.state(), true);
                }
                if (!isRerun) {
                  // the db knows about an in-progress import that we also know about. this is going
                  // to be a no-op.
                  return stateInMem;
                }
                if (!stateInMem.persisted()) {
                  // let's not get into a loop where our task execution depends on the database
                  // having persisted the latest task, whilst we keep creating new states for the
                  // database to persist. otherwise the database will be persisting something old
                  // and by the time it's persisted we're already asking it to persist something
                  // else, and we'll never end up running the task.
                  return stateInMem;
                }
                return new PersistableImportState(stateInMem.state().withRerunReadiness(), false);
              });
      if (isRerun) {
        if (!persistableState.persisted()) {
          // we need the persistence loop to have persisted the rerun attempt before we enqueue it,
          // for reasons I no longer remember
          return;
        }
        ImportTask task = taskByRequest.get(importFromDb.request());
        if (task != null) {
          if ((task.availability() != TaskAvailability.AVAILABLE
              || task.waitUntil().orElse(Instant.MIN).isAfter(clock.rightNow())
              || task.importState().status() != ImportStatus.TERMINATED
              || task.importState().version() > persistableState.state().version())) {
            return;
          }
          if (!taskByRequest.remove(importFromDb.request(), task)) {
            return;
          }
          logger.atInfo().log(
              "%s: deleted old task for import request %s because the task is ready for a rerun",
              Thread.currentThread().getName(), importFromDb.request().id());
        }
      }
      enqueue(importFromDb.request(), persistableState.state(), isRerun);
    }
  }

  private void enqueue(ImportRequest request, ImportState state, boolean isRerun) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);

    // rate-limiting Hostfully API key fetches at the Jooptick level instead of at the database
    // level means Jooptick can't scale horizontally. something to change if we need horizontal
    // scaling. or, we could avoid changing it if we sharded by request id.
    ImportState stateToUse;
    HostfullyCredentials credentials = request.credentialsHostfully().orElseThrow();
    Duration untilNextFetch = vendorScheduler.untilNextFetch(credentials);
    if (vendorScheduler.acquirePermissionToFetch(credentials)) {
      // removing the Hostfully blob will cause the Hostfully integration stepper to re-fetch.
      stateToUse = state.withoutBlobFromHostfully();
    } else {
      stateToUse = state;
    }

    ImportTask result =
        this.taskByRequest.putIfAbsent(request, new ImportTask(request, stateToUse));
    if (result == null) {
      // we just enqueued this task for the first time since the scheduler started, or, the task was
      // removed because it was due for a re-run.
      if (isRerun) {
        logger.atInfo().log("enqueued an import rerun for %s: %s", request.kooptian(), stateToUse);
        if (stateToUse.blobFromHostfully().isPresent()) {
          logger.atInfo().log(
              "vendor re-fetch denied for %s; will update Kooptian info only; next fetch in: %s",
              request.kooptian(), untilNextFetch);
        } else {
          logger.atInfo().log("vendor re-fetch approved for %s", request.kooptian());
        }
      } else {
        logger.atInfo().log("enqueued an import for %s", request.kooptian());
      }
    }
  }

  private interface ImportTaskTransformer {
    /** An idempotent transformation on a task. */
    ImportTask transform(ImportTask task);
  }

  public void stop() {
    loops.forEach(loop -> loop.cancel(true));
    requestPoller.shutdown();
    importExecutor.shutdown();
    importSaver.shutdown();
  }

  private record PersistableImportState(ImportState state, boolean persisted) {
    public PersistableImportState withPersisted() {
      return new PersistableImportState(state, true);
    }
  }
}
