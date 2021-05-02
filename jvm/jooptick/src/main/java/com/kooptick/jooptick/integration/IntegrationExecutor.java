package com.kooptick.jooptick.integration;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.collect.Ordering;
import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.event.ImportTerminated;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.integration.ImportRefresh;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequest;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshRequestId;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshState;
import com.kooptick.jooptick.entity.integration.ImportRefresh.ImportRefreshUpdate;
import com.kooptick.jooptick.entity.integration.ImportRequest;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTask.TaskAvailability;
import com.kooptick.jooptick.entity.integration.ImportTask.VendorFetchHint;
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
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class IntegrationExecutor {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private static final int IMPORT_RUNNER_COUNT = 8;
  private static final int MAX_TASK_FAILURES = 16;
  private final Ktdb db;
  private final ConcurrentMap<ImportRequest, PersistableImportState> stateToPersistByRequest;
  private final ExecutorService importExecutor;
  private final ScheduledExecutorService shutdownExecutor;
  private final ExecutorService importDbWriter;
  private final ImmutableMap<Vendor, IntegrationStepper> stepperByVendor;
  private final AtomicReference<ImportTask> taskState;
  private final KooptianNotifier kooptianNotifier;
  private final AdminNotifier adminNotifier;
  private final WallClock clock;
  private final ConcurrentLinkedQueue<Future<?>> everyLoop;
  private final EventBus bus;
  private final VendorFetchScheduler vendorScheduler;
  private final ReentrantLock importTaskAvailabilityLock = new ReentrantLock();
  private final Condition importTaskAvailable = importTaskAvailabilityLock.newCondition();

  /**
   * This redundant state exists to address some race condition I haven't yet sorted out where dead
   * tasklets are resurrected by other tasklets. Only use it for sanity checks! For all normal
   * operations, rely on the task's state as officially stored in {@link #taskState}.
   */
  private final ConcurrentMap<UUID, Boolean> taskletTerminatedById = Maps.newConcurrentMap();
  // this is to satisfy me that no two threads are claiming the same tasklet at the same time
  private final ConcurrentMap<UUID, String> taskletOwnerById = Maps.newConcurrentMap();

  @Inject
  IntegrationExecutor(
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
    stateToPersistByRequest = Maps.newConcurrentMap();
    importDbWriter =
        Executors.newSingleThreadExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("import-persistence-runner");
              t.setDaemon(false);
              return t;
            });
    everyLoop = new ConcurrentLinkedQueue<>();
    taskState = new AtomicReference<>();
    shutdownExecutor =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              Thread thread = new Thread(r);
              thread.setName("shutdown-initiator");
              thread.setDaemon(true);
              return thread;
            });
  }

  public void start() {
    runTaskletsToCompletion();
    persistForever();
    shutdownIfNoRequests();
    logger.atInfo().log("initialized");
  }

  private void shutdownIfNoRequests() {
    shutdownExecutor.schedule(
        this::stop,
        Duration.ofMinutes(14).plus(Duration.ofSeconds(30)).toMillis(),
        TimeUnit.MILLISECONDS);
  }

  private void runTaskletsToCompletion() {
    for (int i = 0; i < IMPORT_RUNNER_COUNT; i++) {
      int workerId = i + 1;
      Future<?> loop =
          this.importExecutor.submit(
              () -> {
                boolean shouldSleepUntilWork = true;
                while (true) {
                  try {
                    if (taskState.get().importState().status() == ImportStatus.TERMINATED) {
                      logger.atInfo().log(
                          "worker %s exiting because task terminated: %s",
                          workerId, taskState.get());
                      break;
                    }
                    if (shouldSleepUntilWork) {
                      waitForImportWork();
                    }
                    // spending of CPU cycles is opt-in, not opt-out. our assumption is that there
                    // is no point iterating again until notified of further work to do. when we
                    // have specific knowledge to the contrary we set this flag to false.
                    shouldSleepUntilWork = true;
                    var taskMaybe = claimAvailableUnterminatedTask();
                    if (taskMaybe.isEmpty()) {
                      // there are no imports pending, or they are being handled by other threads.
                      continue;
                    }

                    ImportTask task;
                    {
                      // this whole block is a terrible hack to get past some race condition where
                      // tasklets are resurrecting other, already terminated tasklets.
                      ImportTask unpruned = taskMaybe.get();
                      ImmutableSet<ImportTasklet> toDrop =
                          unpruned.tasklets().stream()
                              .filter(t -> taskletTerminatedById.getOrDefault(t.id(), false))
                              .collect(toImmutableSet());
                      task = unpruned.withoutTasklets(toDrop);
                      boolean replaced = taskState.compareAndSet(unpruned, task);
                      if (!replaced) {
                        // this is a really bad bug. it means that some other thread was able to
                        // claim the task even though we think we've already claimed it.
                        logger.atSevere().log(
                            "%s tried to prune tasklets of task %s, but would have overwritten"
                                + " something; will do nothing",
                            Thread.currentThread().getName(), task.request().id());
                        // let some thread check again on this task.
                        taskState.updateAndGet(t -> t.withAvailability(TaskAvailability.AVAILABLE));
                        continue;
                      }
                      if (!task.tasklets().equals(unpruned.tasklets())) {
                        // this is a bug. it means that some other thread failed to clean up after
                        // itself, or interfered with another thread's clean-up.
                        logger.atWarning().atMostEvery(1, TimeUnit.SECONDS).log(
                            "%s: pruned a terminated tasklet; had %s, now: %s",
                            Thread.currentThread().getName(), unpruned.tasklets(), task.tasklets());
                        // let some thread check again on this task.
                        taskState.updateAndGet(t -> t.withAvailability(TaskAvailability.AVAILABLE));
                      }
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
                      ImportTask taskWithNextSteps =
                          taskState.updateAndGet(
                              (t) -> {
                                if (t == null) {
                                  // because threads are vying for tasklets, it is sometimes
                                  // possible for one thread to terminate a task while the other is
                                  // still waiting to execute a tasklet.
                                  logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                                      "%s owns a task whose global state has disappeared; did it"
                                          + " terminate? leaving dead. task id: %s, next steps "
                                          + "would have been: %s",
                                      Thread.currentThread().getName(),
                                      task.request().id(),
                                      nextSteps);
                                  return null;
                                }
                                if (!t.tasklets().isEmpty()) {
                                  logger.atWarning().atMostEvery(1, TimeUnit.SECONDS).log(
                                      "%s owns as task that somebody else has altered; what"
                                          + " happened? task id: %s; expected empty tasklets,"
                                          + " found: %s; leaving untouched, with its current"
                                          + " status of: %s",
                                      Thread.currentThread().getName(),
                                      t.request().id(),
                                      t.tasklets(),
                                      t.availability());
                                  return t;
                                }
                                return t.withTasklets(nextSteps)
                                    .withAvailability(TaskAvailability.AVAILABLE);
                              });
                      if (taskWithNextSteps == null
                          || !taskWithNextSteps.tasklets().equals(nextSteps)) {
                        logger.atWarning().log(
                            "%s failed to update next steps; task instead is: %s",
                            Thread.currentThread().getName(), taskWithNextSteps);
                        // some race condition occurred. let's not sleep in this case, but no need
                        // to wake anyone else up - just keep trying until we succeed or sleep.
                        shouldSleepUntilWork = false;
                      } else {
                        logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                            "%s computed next steps for task %s, will awaken all workers: %s",
                            Thread.currentThread().getName(),
                            task.importState().requestId(),
                            nextSteps);
                        // let's loop immediately in this case. we know there's more to be done.
                        shouldSleepUntilWork = false;
                        // also, let's awaken everyone in case we have enough tasklets to go around.
                        signalImportWork(ImportWorkerAudience.EVERYONE);
                      }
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
                      taskState.updateAndGet(t -> t.withAvailability(TaskAvailability.AVAILABLE));
                      // In this case, go to sleep until signaled, and do not signal anyone at all.
                      // Every tasklet is already being handled.
                      continue;
                    }

                    var tasklet = taskletMaybe.get();
                    iterateOnTaskAndUnclaim(task, tasklet);
                    // whenever we've done some work for a task, assume there's further work to be
                    // done. occasionally this worker thread, in the next iteration of this loop,
                    // will discover it's reached the end. in that case it will go to sleep until
                    // the next signaling, which is fine logically and wrt performance. we also
                    // signal one other thread out of paranoia that we might not be activating
                    // enough threads to handle the available work. if there really isn't any work,
                    // both threads will sleep immediately.
                    shouldSleepUntilWork = false;
                    signalImportWork(ImportWorkerAudience.JUST_ONE);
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
      everyLoop.add(loop);
    }
  }

  private void iterateOnTaskAndUnclaim(ImportTask importTask, ImportTasklet tasklet) {
    var request = importTask.request();
    /*
     Claim the tasklet, but make its parent available again.
     This part is delicate and suspect and susceptible to race conditions.
    */
    logger.atInfo().log("%s claiming tasklet %s", Thread.currentThread().getName(), tasklet.id());
    ImportTask taskletClaimAttempt =
        taskState.updateAndGet(
            (task) -> {
              if (task == null) {
                // we finished the whole task already.
                logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                    "%s expected to run tasklet %s, but it seems the parent task already completed",
                    Thread.currentThread().getId(), tasklet);
                return null;
              }
              var target = task.tasklets().stream().filter(t -> t.id() == tasklet.id()).findFirst();
              if (target.isEmpty()) {
                // another thread completed this tasklet.
                return task;
              }
              if (target.get().owner().isPresent()) {
                // another thread snagged this tasklet.
                return task;
              }
              // the task is AVAILABLE and the tasklet is not owned; we can claim it.
              return task.withAvailability(TaskAvailability.AVAILABLE)
                  .withTaskletUpdated(tasklet.withOwner(Thread.currentThread().getName()));
            });
    if (taskletClaimAttempt == null) {
      return;
    }
    boolean gotIt =
        taskletClaimAttempt.tasklets().stream()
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
    var transformation = runTaskletAndGetTransformer(request, tasklet);
    // Assuming the task hasn't already been terminated, let's now update it.
    ImportTask ourTaskUpdate =
        taskState.updateAndGet(
            (t) -> {
              // here, somehow, we sometimes resurrect tasklets. how?
              // this operation is atomic with respect to other task-updating threads.
              // however --- it could be running without having a CLAIM on the parent task.
              // even so, other threads seemingly can't jump in the middle here and alter the parent
              // task's tasklets either until this transformation has completed or before it began.
              ImportTask result = transformation.transform(t);
              if (result.importState().status() == ImportStatus.TERMINATED
                  && result.waitUntil().orElse(Instant.MIN).isBefore(clock.rightNow())) {
                logger.atInfo().log(
                    "%s pausing successful import for %s minutes by adding a hiatus to it",
                    Thread.currentThread().getName(),
                    JooptickFlagz.IMPORT_RERUN_INTERVAL_MINUTES.get());
                return result.withHiatus(
                    clock
                        .rightNow()
                        .plus(
                            Duration.ofMinutes(JooptickFlagz.IMPORT_RERUN_INTERVAL_MINUTES.get())));
              }
              return result;
            });
    // Let the import persistence thread know there's something new to persist.
    if (ourTaskUpdate == null) {
      logger.atInfo().log(
          "%s ran tasklet and was going to apply transformation but the parent task terminated: %s",
          Thread.currentThread().getName(), tasklet);
    } else {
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
        logger.atInfo().log(
            "import terminated for %s [history and vendor blob omitted]: %s",
            ourTaskUpdate.request().kooptian(),
            ourTaskUpdate.importState().withoutFailures().withoutBlobFromHostfully());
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
  private ImportTaskTransformer runTaskletAndGetTransformer(
      ImportRequest request, ImportTasklet tasklet) {
    logger.atInfo().log(
        "%s is running this tasklet: %s", Thread.currentThread().getName(), tasklet.name());
    ImportTasklet.ImportStateTransformer transformer;
    try {
      transformer = tasklet.step().prepareTransformation();
      taskletTerminatedById.put(tasklet.id(), true);
    } catch (Exception e) {
      return withCleanUp(getErrorTransformer(request, tasklet, e), tasklet);
    }
    return withCleanUp(getSuccessTransformer(request, tasklet, transformer), tasklet);
  }

  private ImportTaskTransformer withCleanUp(
      ImportTaskTransformer transformer, ImportTasklet tasklet) {
    return (t -> {
      try {
        return transformer.transform(t);
      } finally {
        String owner = taskletOwnerById.remove(tasklet.id());
        if (!Thread.currentThread().getName().equals(owner)) {
          logger.atSevere().log(
              "%s: tasklet %s thinks it is claimed by %s, seems to also be claimed by %s, and"
                  + " was being run by me: %s",
              Thread.currentThread().getName(), tasklet.id(), tasklet.owner(), owner, tasklet);
        }
      }
    });
  }

  private ImportTaskTransformer getSuccessTransformer(
      ImportRequest request,
      ImportTasklet tasklet,
      ImportTasklet.ImportStateTransformer transformer) {
    return task -> {
      if (task.importState().status() == ImportStatus.TERMINATED) {
        logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
            "%s was going to run tasklet %s but parent has terminated",
            Thread.currentThread().getName(), tasklet);
        return task;
      }
      ImportState newImportState;
      try {
        newImportState = transformer.transform(task);
      } catch (Exception e) {
        // an exception HERE is indicative of a bug from which we can't recover. it means that our
        // tasklet ran successfully, but whatever the result it got, there's something wrong with
        // the logic for applying that result to the task. abort. the import will never succeed.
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
      logger.atInfo().log(
          "%s returning task with tasklet %s removed",
          Thread.currentThread().getName(), tasklet.id());
      taskletTerminatedById.put(tasklet.id(), true);
      return task.withImportState(newImportState).withTaskletRemoved(tasklet);
    };
  }

  private ImportTaskTransformer getErrorTransformer(
      ImportRequest request, ImportTasklet tasklet, Exception e) {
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
            "%s is aborting task %s due to max failures limit or HumanReadableException: %s"
                .formatted(Thread.currentThread().getName(), request.toString(), errorDetail));
        taskletTerminatedById.put(tasklet.id(), true);
        return t.withImportState(
                importState.withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED))
            .withTaskletRemoved(tasklet);
      } else {
        logger.atInfo().log(
            "%s is reinstating failed tasklet %s for a retry; %s/%s max failures; wait until: %s",
            Thread.currentThread().getName(),
            tasklet.id(),
            t.failures().size(),
            MAX_TASK_FAILURES,
            hiatus);
        return t.withImportState(importState)
            .withHiatus(hiatus)
            .withTaskletUpdated(tasklet.withNoOwner());
      }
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
    everyLoop.add(
        this.importDbWriter.submit(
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
                  // given an interval of 1 second I'm not concerned about abusing the CPU with
                  // incessant checks.
                  Thread.sleep(1000);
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
    ImportTask taskToClaim = taskState.get();
    if (taskToClaim.availability() != TaskAvailability.AVAILABLE) {
      return Optional.empty();
    }
    var taskClaimAttempted = taskToClaim.withAvailability(TaskAvailability.CLAIMED);
    // Reasoning: updateAndGet is atomic. It is as though the logic inside it were run as a
    // single uninterruptable instruction by each thread. Each thread has its own separate
    // taskClaimAttempted instance. Within a given thread, within a given computeIfPresent, that
    // thread's taskClaimAttempted value replaces the global task state only if the global
    // task state was unclaimed. In that thread, if the taskClaimResult instance is the same
    // instance as the taskClaimAttempted instance, that means the thread "won." It replaced the
    // global task state with its own, claimed task state. Critically, any thread who runs this
    // same logic after that replacement has happened will *not* be able to replace the global
    // task state because they will see the task as having been claimed.
    final ImportTask taskClaimResult;
    taskClaimResult =
        taskState.updateAndGet(
            (t) -> {
              if (t == taskToClaim) {
                return taskClaimAttempted;
              }
              return t;
            });
    if (taskClaimResult != taskClaimAttempted) {
      return Optional.empty();
    }
    // we got it
    ImportTask task =
        taskClaimAttempted.withImportState(
            taskClaimAttempted
                .importState()
                .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.IN_PROGRESS));
    // if our reasoning above was correct, it should be totally impossible for this replace to
    // fail. this thread claimed the task. it should be the only one who could do so. the only
    // way this might have failed is if there is a bug somewhere *else*. which is possible...
    boolean replaced = taskState.compareAndSet(taskClaimResult, task);
    if (!replaced) {
      // this really should absolutely never happen, I'm not coding around it until I see a
      // problem. fingers crossed L O L YOLO MAGA
      throw new RuntimeException(
          "%s updated task %s to in-progress, but overwrote something! shouldn't have happened"
              .formatted(Thread.currentThread().getName(), task.request().id()));
    }
    return Optional.of(task);
  }

  public ImportSuccess runRequest(UUID requestId) {
    try {
      ImportRefresh refresh =
          db.getRefresh(new ImportRefreshRequestId(requestId))
              .orElseThrow(
                  () -> new RuntimeException("no such refresh request: %s".formatted(requestId)));
      Optional<Instant> whenAcked = refresh.state().whenAcked();
      if (whenAcked.isEmpty()) {
        throw new RuntimeException(("Jooptick Ignite has not yet acked %s".formatted(requestId)));
      }
      ImportRefreshRequest request = refresh.request();
      ImportRefreshState state = refresh.state();
      checkArgument(request.vendor() == Vendor.HOSTFULLY, "unsupported vendor: %s", request);
      final ImportRequest target = refresh.target();
      if (db.isImportInProgress(target)) {
        // this should absolutely never happen - it means that somehow an import was started for
        // these credentials via some mechanism other than the logic inside this method, or that
        // a bug in this method's logic is causing double-runs.
        Instant now = clock.rightNow();
        db.updateRefreshState(
            new ImportRefreshUpdate(
                refresh, state.withRejection(now, "Refresh is already underway.")));
        adminNotifier.tell(
            new NotificationKey("duplicate Jooptick one-off launch"),
            "it appears that we've double-launched Jooptick for %s".formatted(request.kooptian()),
            request);
        return ImportSuccess.NON_SUCCESS;
      }
      boolean isRerun = !refresh.isFirstTimeImport();
      return runAndAwait(target, isRerun)
          .map(ImportState::successness)
          .orElse(ImportSuccess.NON_SUCCESS);
    } finally {
      this.stop();
    }
  }

  /**
   * Returns the import's final state, or {@link Optional#empty()} if the import did not terminate.
   */
  private Optional<ImportState> runAndAwait(ImportRequest target, boolean isRerun) {
    Optional<ImportState> lastState = db.getImportState(target);
    CountDownLatch latch = new CountDownLatch(1);
    AtomicReference<ImportState> termination = new AtomicReference<>();
    class ImportTerminationListener {
      @Subscribe
      public void onTermination(ImportTerminated event) {
        if (!event.task().request().equals(target)) {
          return;
        }
        termination.compareAndSet(null, event.task().importState());
        latch.countDown();
      }
    }
    bus.register(new ImportTerminationListener());
    // have to register the listener before we enqueue the import, else there's a race condition.
    // namely, the import could finish before the listener had a chance to register itself.
    enqueue(target, lastState.orElseThrow(), isRerun);
    try {
      latch.await();
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
    return Optional.ofNullable(termination.get());
  }

  private void enqueue(ImportRequest request, ImportState state, boolean isRerun) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);
    // rate-limiting Hostfully API key fetches at the Jooptick level instead of at the database
    // level means we have a race condition. such logic really should live inside Jooptick Ignite.
    ImportState stateToUse;
    HostfullyCredentials credentials = request.credentialsHostfully().orElseThrow();
    Duration untilNextFetch = vendorScheduler.untilNextFetch(credentials);
    boolean canDoVendorFetch = vendorScheduler.acquirePermissionToFetch(credentials);
    if (canDoVendorFetch) {
      // removing the Hostfully blob will cause the Hostfully integration stepper to re-fetch.
      stateToUse = state.withoutBlobFromHostfully();
    } else {
      stateToUse = state;
    }
    final VendorFetchHint vendorFetchHint =
        canDoVendorFetch ? VendorFetchHint.WITH_FETCH : VendorFetchHint.SKIP_FETCH;
    boolean enqueued =
        taskState.compareAndSet(null, new ImportTask(request, stateToUse, vendorFetchHint));
    if (!enqueued) {
      throw new IllegalStateException("a task has already been enqueued");
    }
    if (isRerun) {
      logger.atInfo().log(
          "enqueued an import rerun for %s (history and blob omitted): %s",
          request.kooptian(), stateToUse.withoutFailures().withoutBlobFromHostfully());
    } else {
      logger.atInfo().log("enqueued a first-time import for %s", request.kooptian());
    }
    logger.atInfo().log(
        "enqueued an import for %s (history and blob omitted): %s",
        request.kooptian(), stateToUse.withoutFailures().withoutBlobFromHostfully());
    if (vendorFetchHint == VendorFetchHint.SKIP_FETCH) {
      logger.atInfo().log(
          "vendor re-fetch denied for %s; will update Kooptian info only; next fetch in: %s",
          request.kooptian(), untilNextFetch);
    } else {
      logger.atInfo().log("vendor re-fetch approved for %s", request.kooptian());
    }
    signalImportWork(ImportWorkerAudience.JUST_ONE);
  }

  private void waitForImportWork() throws InterruptedException {
    try {
      importTaskAvailabilityLock.lock();
      // the 15-second cap is a safety measure against below-capacity work throughput, whether due
      // to deadlock, insufficient signaling, or some other bug I'm not thinking of.
      importTaskAvailable.await(15, TimeUnit.SECONDS);
    } finally {
      importTaskAvailabilityLock.unlock();
    }
  }

  private void signalImportWork(ImportWorkerAudience audience) {
    try {
      importTaskAvailabilityLock.lock();
      if (audience == ImportWorkerAudience.EVERYONE) {
        importTaskAvailable.signalAll();
      } else {
        importTaskAvailable.signal();
      }
    } finally {
      importTaskAvailabilityLock.unlock();
    }
  }

  private interface ImportTaskTransformer {
    /** An idempotent transformation on a task. */
    ImportTask transform(ImportTask task);
  }

  public void stop() {
    everyLoop.forEach(loop -> loop.cancel(true));
    try {
      Thread.sleep(5000);
    } catch (InterruptedException ignored) {
      Thread.currentThread().interrupt();
    }
    importExecutor.shutdown();
    importDbWriter.shutdown();
  }

  private record PersistableImportState(ImportState state, boolean persisted) {
    public PersistableImportState withPersisted() {
      return new PersistableImportState(state, true);
    }
  }

  private enum ImportWorkerAudience {
    JUST_ONE,
    EVERYONE
  }
}
