package com.kooptick.jooptick.imp;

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
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpSpec;
import com.kooptick.jooptick.entity.imp.ImpSpecAndState;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.entity.imp.ImpTask.TaskAvailability;
import com.kooptick.jooptick.entity.imp.ImpTask.VendorFetchHint;
import com.kooptick.jooptick.entity.imp.ImpTasklet;
import com.kooptick.jooptick.imp.entity.ImpTerminated;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.kooptian.KooptianNotifier;
import com.worthworth.scaffold.common.alert.entity.AlertKey;
import com.worthworth.scaffold.common.error.ClientException;
import com.worthworth.scaffold.common.error.MichaelException;
import com.worthworth.scaffold.common.error.RateLimitException;
import com.worthworth.scaffold.common.error.ReadableException;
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
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickImpExecutor {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private static final int TASKLET_RUNNER_COUNT = 8;
  private static final int MAX_TASK_FAILURES = 16;
  private final Ktdb db;
  private final ConcurrentMap<ImpSpec, PersistableImpState> stateToPersistByRequest;
  private final AtomicReference<ImpState> lastPersisted;
  private final ExecutorService importExecutor;
  private final ExecutorService importDbWriter;
  private final ImmutableMap<Vendor, ImpStepper> stepperByVendor;
  private final AtomicReference<Instant> taskTimeout;
  private final BlockingReference<ImpTask> taskState;
  private final KooptianNotifier kooptianNotifier;
  private final AdminAlertSender adminNotifier;
  private final WallClock clock;
  private final ConcurrentLinkedQueue<Future<?>> everyLoop;
  private final EventBus bus;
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
  JooptickImpExecutor(
      Ktdb ktdb,
      ImmutableSet<ImpStepper> steppers,
      KooptianNotifier kooptianNotifier,
      AdminAlertSender adminNotifier,
      WallClock clock,
      EventBus bus) {
    this.db = ktdb;
    this.stepperByVendor =
        ImmutableMap.copyOf(
            steppers.stream().collect(Collectors.toMap(ImpStepper::vendor, s -> s)));
    this.kooptianNotifier = kooptianNotifier;
    this.adminNotifier = adminNotifier;
    this.clock = clock;
    this.bus = bus;
    AtomicInteger importThreadCount = new AtomicInteger();
    this.importExecutor =
        Executors.newFixedThreadPool(
            TASKLET_RUNNER_COUNT,
            r -> {
              var t = new Thread(r);
              t.setName("import-runner-%d".formatted(importThreadCount.incrementAndGet()));
              t.setDaemon(true);
              return t;
            });
    stateToPersistByRequest = Maps.newConcurrentMap();
    lastPersisted = new AtomicReference<>();
    importDbWriter =
        Executors.newSingleThreadExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("import-persistence-runner");
              t.setDaemon(false);
              return t;
            });
    everyLoop = new ConcurrentLinkedQueue<>();
    taskState = new BlockingReference<>();
    taskTimeout = new AtomicReference<>();
  }

  public void start() {
    runTaskletsToCompletion();
    persistForever();
    logger.atInfo().log("initialized");
  }

  private void runTaskletsToCompletion() {
    for (int i = 0; i < TASKLET_RUNNER_COUNT; i++) {
      int workerId = i + 1;
      Future<?> loop =
          this.importExecutor.submit(
              () -> {
                boolean shouldSleepUntilWork = true;
                while (true) {
                  try {
                    if (taskState.get() != null
                        && taskState.get().impState().status() == ImpStatus.TERMINATED) {
                      logger.atInfo().log(
                          "worker %s exiting because task terminated: %s",
                          workerId, taskState.get());
                      break;
                    }
                    // hideous though it is, I'm duplicating these four lines before and after the
                    // waitForImpWork in case of some issue with locking.
                    if (taskTimeout.get() != null && clock.rightNow().isAfter(taskTimeout.get())) {
                      logger.atInfo().log("worker %s exiting due to timeout", workerId);
                      break;
                    }
                    if (shouldSleepUntilWork) {
                      waitForImpWork();
                    }
                    if (taskTimeout.get() != null && clock.rightNow().isAfter(taskTimeout.get())) {
                      logger.atInfo().log("worker %s exiting due to timeout", workerId);
                      break;
                    } else if (taskTimeout.get() == null || taskState.get() == null) {
                      shouldSleepUntilWork = true;
                      continue;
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
                    ImpTask task;
                    {
                      // this whole block is a terrible hack to get past some race condition where
                      // tasklets are resurrecting other, already terminated tasklets.
                      ImpTask unpruned = taskMaybe.get();
                      ImmutableSet<ImpTasklet> toDrop =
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
                      ImmutableList.Builder<ImpTasklet> nextStepsBuilder = ImmutableList.builder();
                      try {
                        nextStepsBuilder.addAll(
                            getIntegrationStepper(task.request().vendor()).getNextSteps(task));
                      } catch (RuntimeException e) {
                        logger.atSevere().withCause(e).log(
                            "could not determine next steps for task %s", task);
                      }
                      ImmutableList<ImpTasklet> nextSteps = nextStepsBuilder.build();
                      ImpTask taskWithNextSteps =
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
                            task.impState().requestId(),
                            nextSteps);
                        // let's loop immediately in this case. we know there's more to be done.
                        shouldSleepUntilWork = false;
                        // also, let's awaken everyone in case we have enough tasklets to go around.
                        signalImpWork(ImpWorkerAudience.EVERYONE);
                      }
                      continue;
                    }
                    var taskletMaybe =
                        task.tasklets().stream().filter(t -> t.owner().isEmpty()).findAny();
                    if (taskletMaybe.isEmpty()) {
                      logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
                          "waiting for task %s to have tasklets available; tasklet owners are: %s",
                          task.impState().requestId(),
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
                    signalImpWork(ImpWorkerAudience.JUST_ONE);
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

  private void iterateOnTaskAndUnclaim(ImpTask impTask, ImpTasklet tasklet)
      throws InterruptedException {
    var request = impTask.request();
    /*
     Claim the tasklet, but make its parent available again.
     This part is delicate and suspect and susceptible to race conditions.
    */
    logger.atInfo().log("%s claiming tasklet %s", Thread.currentThread().getName(), tasklet.id());
    ImpTask taskletClaimAttempt =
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
            .flatMap(ImpTasklet::owner)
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
    ImpTaskTransformer transformation = runTaskletAndGetTransformer(request, tasklet);
    // Assuming the task hasn't already been terminated, let's now update it.
    ImpTask ourTaskUpdate = taskState.updateAndGet(transformation::transform);
    // Let the import persistence thread know there's something new to persist.
    if (ourTaskUpdate == null) {
      logger.atInfo().log(
          "%s ran tasklet and was going to apply transformation but the parent task terminated: %s",
          Thread.currentThread().getName(), tasklet);
    } else {
      ImpState ourStateUpdate = ourTaskUpdate.impState();
      stateToPersistByRequest.compute(
          request,
          (key, latestState) -> {
            ImpState otherState;
            if (latestState == null) {
              otherState = null;
            } else {
              otherState = latestState.state();
            }
            if (otherState == null || ourStateUpdate.version() > otherState.version()) {
              return new PersistableImpState(ourStateUpdate, false);
            }
            return latestState;
          });
      if (ourTaskUpdate.impState().status() == ImpStatus.TERMINATED) {
        logger.atInfo().log(
            "import terminated for %s [history and vendor blob omitted]: %s",
            ourTaskUpdate.request().kooptian(),
            ourTaskUpdate.impState().withoutFailures().withoutBlobFromHostfully());
        bus.post(new ImpTerminated(ourTaskUpdate));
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
                .map(ImpTasklet::owner)
                .map(o -> o.map(v -> "owner=%s".formatted(v.id())).orElse("<no owner>"))
                .orElse("gone"),
        ourTaskUpdate == null
            ? "gone"
            : ourTaskUpdate.tasklets().stream()
                .map(l -> "%s: %s".formatted(l.id(), l.owner()))
                .collect(Collectors.joining(" | ")));
  }

  /** Performs the next step this task needs. Does not update the task's status in the database. */
  private ImpTaskTransformer runTaskletAndGetTransformer(ImpSpec request, ImpTasklet tasklet) {
    logger.atInfo().log(
        "%s is running this tasklet: %s", Thread.currentThread().getName(), tasklet.name());
    ImpTasklet.ImpStateTransformer transformer;
    try {
      transformer = tasklet.step().prepareTransformation();
      taskletTerminatedById.put(tasklet.id(), true);
    } catch (Exception e) {
      return withCleanUp(getErrorTransformer(request, tasklet, e), tasklet);
    }
    return withCleanUp(getSuccessTransformer(request, tasklet, transformer), tasklet);
  }

  private ImpTaskTransformer withCleanUp(ImpTaskTransformer transformer, ImpTasklet tasklet) {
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

  private ImpTaskTransformer getSuccessTransformer(
      ImpSpec request, ImpTasklet tasklet, ImpTasklet.ImpStateTransformer transformer) {
    return task -> {
      if (task.impState().status() == ImpStatus.TERMINATED) {
        logger.atInfo().atMostEvery(1, TimeUnit.SECONDS).log(
            "%s was going to run tasklet %s but parent has terminated",
            Thread.currentThread().getName(), tasklet);
        return task;
      }
      ImpState newImpState;
      try {
        newImpState = transformer.transform(task);
      } catch (Exception e) {
        // an exception HERE is indicative of a bug from which we can't recover. it means that our
        // tasklet ran successfully, but whatever the result it got, there's something wrong with
        // the logic for applying that result to the task. abort. the import will never succeed.
        logger.atSevere().withCause(e).log("%s: %s failed to update task state", request, tasklet);
        Alerts.builder()
            .affecting(request.kooptian())
            .about(
                "import tasklet for %s failed to transform task state",
                request.kooptian().username())
            .saying(
                "tasklet %s's transform threw a %s: %s: %s",
                tasklet.name(), e.getClass(), e.getMessage(), Throwables.getStackTraceAsString(e))
            .send(adminNotifier);
        taskletTerminatedById.put(tasklet.id(), true);
        return task.withImpState(
                task.impState()
                    .withTerminalFailure(
                        "tasklet %s's transform threw a %s: %s: %s"
                            .formatted(
                                tasklet.name(),
                                e.getClass(),
                                e.getMessage(),
                                Throwables.getStackTraceAsString(e)),
                        clock.rightNow()))
            .withTaskletRemoved(tasklet);
      }
      logger.atInfo().log(
          "%s returning task with tasklet %s removed",
          Thread.currentThread().getName(), tasklet.id());
      taskletTerminatedById.put(tasklet.id(), true);
      return task.withImpState(newImpState).withTaskletRemoved(tasklet);
    };
  }

  private ImpTaskTransformer getErrorTransformer(ImpSpec request, ImpTasklet tasklet, Exception e) {
    if (e instanceof MichaelException me) {
      Alerts.builder()
          .affecting(request.kooptian())
          .about(me.getKey())
          .saying(me.getDetail())
          .send(adminNotifier);
    } else if (e instanceof ReadableException he) {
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
          e instanceof ReadableException he
              ? he.getMessage()
              : "%s: %s: %s"
                  .formatted(e.getClass(), e.getMessage(), Throwables.getStackTraceAsString(e));
      var importState = t.impState().withFailure(errorDetail);
      if (t.failures().size() >= MAX_TASK_FAILURES || e instanceof ReadableException) {
        Alerts.builder()
            .affecting(request.kooptian())
            .about(createFailureNotificationKey(request))
            .saying(
                "%s is aborting task %s due to max failures limit or ReadableException: %s",
                Thread.currentThread().getName(), request.toString(), errorDetail)
            .send(adminNotifier);
        taskletTerminatedById.put(tasklet.id(), true);
        return t.withImpState(importState.withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED))
            .withTaskletRemoved(tasklet);
      } else {
        logger.atInfo().log(
            "%s is reinstating failed tasklet %s for a retry; %s/%s max failures; wait until: %s",
            Thread.currentThread().getName(),
            tasklet.id(),
            t.failures().size(),
            MAX_TASK_FAILURES,
            hiatus);
        return t.withImpState(importState)
            .withHiatus(hiatus)
            .withTaskletUpdated(tasklet.withNoOwner());
      }
    };
  }

  @VisibleForTesting
  static AlertKey createFailureNotificationKey(ImpSpec request) {
    return AlertKey.of(
        "import %s failed for %s".formatted(request.id().value(), request.kooptian().username()));
  }

  private ImpStepper getIntegrationStepper(Vendor vendor) {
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
                if (taskTimeout.get() != null && clock.rightNow().isAfter(taskTimeout.get())) {
                  logger.atInfo().log("terminating persistence loop due to timeout");
                  Thread.currentThread().interrupt();
                  break;
                }
                try {
                  for (Map.Entry<ImpSpec, PersistableImpState> entry :
                      stateToPersistByRequest.entrySet()) {
                    ImpSpec impSpec = entry.getKey();
                    PersistableImpState pis = entry.getValue();
                    ImpState stateToPersist = pis.state();
                    if (!pis.persisted()) {
                      persistPersistently(impSpec, stateToPersist);
                      // mark this state as persisted (if it's still the latest state... else no-op)
                      stateToPersistByRequest.compute(
                          impSpec,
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
  private void persistPersistently(ImpSpec impSpec, ImpState impState) throws InterruptedException {
    while (true) {
      try {
        db.of(impSpec.kooptian()).updateImp(impState);
        lastPersisted.updateAndGet(
            (otherState) -> {
              if (otherState != null && otherState.version() > impState.version()) {
                logger.atSevere().log("it seems like more than one thread is persisting state!");
              }
              return impState;
            });
        break;
      } catch (Exception exception) {
        logger.atSevere().withCause(exception).log(
            "was unable to persist %s to ktdb; this will be retried until it works", impState);
        Thread.sleep(10000);
      }
    }
  }

  private Optional<ImpTask> claimAvailableUnterminatedTask() throws InterruptedException {
    // do not start new work if we're within 1 second of the timeout
    if (clock.rightNow().isAfter(taskTimeout.get().minus(Duration.ofSeconds(1)))) {
      return Optional.empty();
    }
    ImpTask taskToClaimMaybe = taskState.get();
    if (taskToClaimMaybe == null || taskToClaimMaybe.availability() != TaskAvailability.AVAILABLE) {
      return Optional.empty();
    }
    ImpTask taskClaimAttempted = taskToClaimMaybe.withAvailability(TaskAvailability.CLAIMED);
    // This method cannot conflict with itself. Updates *outside* this method may cause our claim
    // attempt to fail due to staleness! But within this method, the claim attempt is race-free.
    // Reasoning: updateAndGet is atomic. It is as though the logic inside it were run as a
    // single uninterruptable instruction by each thread. Each thread has its own *separate*
    // taskClaimAttempted instance. Within a given thread, within a given computeIfPresent, that
    // thread's taskClaimAttempted value replaces the global task state only if the global
    // task state was unclaimed. In that thread, if the taskClaimResult instance is the same
    // instance as the taskClaimAttempted instance, that means the thread "won." It replaced the
    // global task state with its own, claimed task state. Critically, any thread who runs this
    // same logic after that replacement has happened will *not* be able to replace the global
    // task state because they will see the task as having been claimed.
    final ImpTask taskClaimResult;
    taskClaimResult =
        taskState.updateAndGet(
            (t) -> {
              if (t == taskToClaimMaybe) {
                return taskClaimAttempted;
              }
              return t;
            });
    if (taskClaimResult != taskClaimAttempted) {
      return Optional.empty();
    }
    logger.atInfo().log(
        "%s seemingly claimed task %s: %s",
        Thread.currentThread().getName(), taskClaimResult.request().id(), taskToClaimMaybe);
    // we got it
    ImpTask task =
        taskClaimAttempted.withImpState(
            taskClaimAttempted
                .impState()
                .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.IN_PROGRESS));
    // if our reasoning above was correct, the only way it's possible for the replace below to fail
    // is if we missed our chance and another worker thread managed to update the task's state.
    boolean replaced = taskState.compareAndSet(taskClaimResult, task);
    if (!replaced) {
      logger.atSevere().log(
          "%s claim attempt got clobbered, probably by %s",
          Thread.currentThread().getName(), taskState.getLastMutator(), task.request().id());
      throw new RuntimeException(
          "%s updated task %s to in-progress, but overwrote something! shouldn't have happened"
              .formatted(Thread.currentThread().getName(), task.request().id()));
    }
    return Optional.of(task);
  }

  public ImpAttempt.Result runRequest(ImpAttempt.RequestId requestId, Instant timeout) {
    ImpAttempt refresh =
        db.getImpAttempt(requestId)
            .orElseThrow(() -> ClientException.saying("no such refresh request: %s", requestId));
    Optional<Instant> whenAcked = refresh.state().whenAckedByIgnite();
    if (whenAcked.isEmpty()) {
      // this request isn't sanctioned and shouldn't have been requested yet. probably a bug.
      throw ClientException.saying("Jooptick Ignite has not yet acked %s", requestId);
    }
    ImpAttempt.Request request = refresh.request();
    checkArgument(request.vendor() == Vendor.HOSTFULLY, "unsupported vendor: %s", request);
    final ImpSpec target = refresh.target();
    boolean hasPastImp = !refresh.isFirstTimeImp();
    Optional<ImpState> startState = getStartingImpState(request, target);
    if (startState.isEmpty()) {
      // we already logged the problem, just return
      return new ImpAttempt.Result(
          ImpAttempt.Status.TERMINAL,
          ImpAttempt.ServiceProblem.BUG,
          Optional.of(ImpSuccess.NON_SUCCESS));
    }
    Optional<ImpState> importState = runAndAwait(target, startState.get(), hasPastImp, timeout);
    if (importState.isEmpty()) {
      logger.atSevere().log("no import state was returned from runAndAwait; request = %s", request);
      return new ImpAttempt.Result(
          ImpAttempt.Status.TERMINAL,
          ImpAttempt.ServiceProblem.BUG,
          Optional.of(ImpSuccess.NON_SUCCESS));
    }
    if (importState.get().status() != ImpStatus.TERMINATED) {
      return new ImpAttempt.Result(
          ImpAttempt.Status.MORE_TO_DO, ImpAttempt.ServiceProblem.NONE, Optional.empty());
    }
    return new ImpAttempt.Result(
        ImpAttempt.Status.TERMINAL,
        ImpAttempt.ServiceProblem.NONE,
        Optional.of(importState.get().successness()));
  }

  /** This is where the clone operation (if applicable) happens. */
  private Optional<ImpState> getStartingImpState(ImpAttempt.Request request, ImpSpec target) {
    try {
      boolean impInProgress = db.isImpInProgress(target);
      if (impInProgress) {
        logger.atInfo().log("resuming incomplete import: %s", request);
      }
      ImpState impStateUnmodified =
          db.getFullImpState(target)
              .orElseThrow(
                  () ->
                      new IllegalStateException(
                          "attempted to run an imp for %s but they have no existing imp state in db"
                              .formatted(target.kooptian())));
      ImpState state;
      if (target.kooptian().usernameOfClonee().isEmpty()) {
        state = impStateUnmodified;
      } else {
        Kooptian clonee =
            db.findKooptian(target.kooptian().usernameOfClonee().get())
                .orElseThrow(
                    () ->
                        new IllegalStateException(
                            "clonee does not exist: %s"
                                .formatted(target.kooptian().usernameOfClonee())));
        ImpSpecAndState successfulImp =
            db.getImpsTerminatedBefore(clock.rightNow()).stream()
                .filter(i -> i.request().kooptian().equals(clonee))
                .filter(ImpSpecAndState::succeededEver)
                .findAny()
                .orElseThrow(
                    () ->
                        new IllegalStateException(
                            "tried to clone %s but they have no successful import"
                                .formatted(clonee)));
        HostfullyImpBlob blob =
            db.getFullImpState(successfulImp.request())
                .orElseThrow()
                .blobFromHostfully()
                .orElseThrow(
                    () ->
                        new IllegalStateException(
                            "tried to clone %s but they have no vendor blob".formatted(clonee)));
        state = impStateUnmodified.withBlobFromHostfully(blob);
      }
      return Optional.of(impInProgress ? state : state.withoutBlobFromHostfully());
    } catch (IllegalStateException e) {
      logger.atSevere().withCause(e).log();
      return Optional.empty();
    }
  }

  /** Returns the import's final state, or {@link Optional#empty()} if something went very wrong. */
  private Optional<ImpState> runAndAwait(
      ImpSpec target, ImpState lastState, boolean hasPastImp, Instant timeout) {
    CountDownLatch finished = new CountDownLatch(1);
    class ImpTerminationListener {
      @Subscribe
      public void onTermination(ImpTerminated event) {
        if (!event.task().request().equals(target)) {
          return;
        }
        finished.countDown();
      }
    }
    // have to register the listener before we enqueue the import. otherwise, the import could have
    // finished before the listener had the chance to register itself. then we'd wait forever.
    bus.register(new ImpTerminationListener());
    // also have to wake up if we hit the timeout.
    Thread signaler =
        new Thread(
            () -> {
              try {
                Thread.sleep(Duration.between(clock.rightNow(), timeout.plusMillis(10)).toMillis());
                signalImpWork(ImpWorkerAudience.EVERYONE);
              } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
              }
              finished.countDown();
            },
            "timeout signaler");
    signaler.setDaemon(true);
    signaler.start();
    try {
      enqueue(target, lastState, hasPastImp, timeout);
      finished.await();
      while (clock.rightNow().isBefore(timeout)
          && !stateToPersistByRequest.get(target).persisted()) {
        logger.atInfo().log("import ceased, now waiting for results to be persisted");
        //noinspection BusyWait
        Thread.sleep(1000);
      }
      // give the database some buffer to persist the final state
      Thread.sleep(2000);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
    return Optional.ofNullable(lastPersisted.get());
  }

  private void enqueue(ImpSpec request, ImpState state, boolean hasPastImp, Instant timeout)
      throws InterruptedException {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);
    // rate-limiting Hostfully API key fetches at the Jooptick level instead of at the database
    // level means we have a race condition. such logic really should live inside Jooptick Ignite.
    boolean timeBoxed = taskTimeout.compareAndSet(null, timeout);
    VendorFetchHint fetchHint =
        request.kooptian().usernameOfClonee().isPresent()
            ? VendorFetchHint.SKIP_FETCH
            : VendorFetchHint.WITH_FETCH;
    boolean enqueued = taskState.compareAndSet(null, new ImpTask(request, state, fetchHint));
    if (!timeBoxed || !enqueued) {
      throw new IllegalStateException("a task has already been enqueued");
    }
    if (hasPastImp) {
      logger.atInfo().log(
          "enqueued an import rerun for %s (history and blob omitted): %s",
          request.kooptian(), state.withoutFailures().withoutBlobFromHostfully());
    } else {
      logger.atInfo().log("enqueued a first-time import for %s", request.kooptian());
    }
    signalImpWork(ImpWorkerAudience.JUST_ONE);
  }

  private void waitForImpWork() throws InterruptedException {
    try {
      importTaskAvailabilityLock.lock();
      // the 15-second cap is a safety measure against below-capacity work throughput, whether due
      // to deadlock, insufficient signaling, or some other bug I'm not thinking of.
      boolean found = importTaskAvailable.await(15, TimeUnit.SECONDS);
      if (!found) {
        logger.atInfo().atMostEvery(10, TimeUnit.SECONDS).log("awaiting work");
      }
    } finally {
      importTaskAvailabilityLock.unlock();
    }
  }

  private void signalImpWork(ImpWorkerAudience audience) {
    try {
      importTaskAvailabilityLock.lock();
      if (audience == ImpWorkerAudience.EVERYONE) {
        importTaskAvailable.signalAll();
      } else {
        importTaskAvailable.signal();
      }
    } finally {
      importTaskAvailabilityLock.unlock();
    }
  }

  private interface ImpTaskTransformer {
    /** An idempotent transformation on a task. */
    ImpTask transform(ImpTask task);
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

  private record PersistableImpState(ImpState state, boolean persisted) {
    public PersistableImpState withPersisted() {
      return new PersistableImpState(state, true);
    }
  }

  private enum ImpWorkerAudience {
    JUST_ONE,
    EVERYONE
  }
}
