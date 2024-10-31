package com.kooptick.jooptick.imp;

import static com.google.common.base.Preconditions.*;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.base.Throwables;
import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.entity.imp.ImpTask.VendorFetchHint;
import com.kooptick.jooptick.entity.imp.ImpTasklet.ImpStateTransformer;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.error.ClientException;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.thread.IrreversibleCondition;
import com.loopathena.scaffold.common.thread.ThreadFlag;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Singleton
public final class JooptickImpExecutor {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(
      name = "imp_tasklet_runner_count",
      help = "How many threads to dedicate to imp tasklets.")
  private static final Flag<Integer> TASKLET_RUNNER_COUNT =
      Flagz.valueOf(8).withValidator(v -> v >= 1);

  private static final int MAX_CUMULATIVE_TASK_FAILURES_EXCLUDING_RATE_LIMIT = 3;
  private static final Logger log = LoggerFactory.getLogger(JooptickImpExecutor.class);

  private final Ktdb db;
  private final WallClock clock;
  private final AlertSender alerter;
  private final ImpStepperMultiVendor stepper;
  private final BlockingQueue<ImpEvent> events;
  private final IrreversibleCondition shouldPauseNowOrWasMarkedAsCompleteInDb;
  private final AtomicReference<ImpTask> currentState;
  private final AtomicReference<ImpTask> persistedState;
  private final AtomicReference<Kooptian> kooptian;
  private final ScheduledExecutorService dbWriter;
  private final ExecutorService mutator;
  private final ExecutorService taskletRunner;
  private final ConcurrentLinkedQueue<Future<?>> everyLoop;
  private final ConcurrentLinkedQueue<Future<?>> taskletLoops;
  private final AtomicBoolean started;
  private final AtomicInteger failures;
  private final Duration delayAfterFailure;
  private final Duration delayBeforeExit;
  private final int maxCumulativeFailures;

  @Inject
  JooptickImpExecutor(
      Ktdb db, WallClock clock, AlertSender alerter, ImpStepperMultiVendor stepper) {
    this(
        db,
        clock,
        alerter,
        stepper,
        Duration.ofSeconds(5),
        Duration.ofSeconds(5),
        MAX_CUMULATIVE_TASK_FAILURES_EXCLUDING_RATE_LIMIT);
  }

  @VisibleForTesting
  public JooptickImpExecutor(
      Ktdb db,
      WallClock clock,
      AlertSender alerter,
      ImpStepperMultiVendor stepper,
      Duration delayAfterFailure,
      Duration delayBeforeExit,
      int maxCumulativeFailures) {
    this.db = db;
    this.clock = clock;
    this.alerter = alerter;
    this.stepper = stepper;
    this.delayAfterFailure = delayAfterFailure;
    this.delayBeforeExit = delayBeforeExit;
    this.maxCumulativeFailures = maxCumulativeFailures;
    events = new LinkedBlockingQueue<>();
    shouldPauseNowOrWasMarkedAsCompleteInDb = new IrreversibleCondition("marked complete in DB");
    currentState = new AtomicReference<>();
    persistedState = new AtomicReference<>();
    kooptian = new AtomicReference<>();
    mutator =
        Executors.newSingleThreadExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("import-state-mutator");
              t.setDaemon(false);
              return t;
            });
    dbWriter =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              var t = new Thread(r);
              t.setName("import-state-db-writer");
              t.setDaemon(false);
              return t;
            });
    AtomicInteger importThreadCount = new AtomicInteger();
    taskletRunner =
        Executors.newFixedThreadPool(
            TASKLET_RUNNER_COUNT.get(),
            r -> {
              var t = new Thread(r);
              t.setName("import-runner-%d".formatted(importThreadCount.incrementAndGet()));
              t.setDaemon(true);
              return t;
            });
    everyLoop = new ConcurrentLinkedQueue<>();
    taskletLoops = new ConcurrentLinkedQueue<>();
    started = new AtomicBoolean();
    failures = new AtomicInteger();
  }

  @VisibleForTesting
  static AlertKey createFailureNotificationKey(ImpSpec request) {
    return AlertKey.of("import failed for %s".formatted(request.kooptian()));
  }

  public void start() {
    checkState(started.compareAndSet(false, true), "already started");
    logger.atInfo().log("starting");
    everyLoop.add(mutator.submit(this::runTaskToCompletion));
    everyLoop.add(
        dbWriter.scheduleWithFixedDelay(
            this::persistOnceIfNecessary, 0, 2500, TimeUnit.MILLISECONDS));
    logger.atInfo().log("initialized");
  }

  public void stop() {
    logger.atInfo().log("stopping");
    everyLoop.forEach(loop -> loop.cancel(true));
    persistOnceIfNecessary();
    try {
      Thread.sleep(delayBeforeExit.toMillis());
    } catch (InterruptedException ignored) {
      Thread.currentThread().interrupt();
    }
    mutator.shutdownNow();
    taskletRunner.shutdownNow();
    dbWriter.shutdownNow();
  }

  private void persistOnceIfNecessary() {
    logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log("%s is alive", Thread.currentThread());
    ImpTask task = currentState.get();
    ImpState current = Optional.ofNullable(task).map(ImpTask::impState).orElse(null);
    if (current == null) {
      return;
    }
    Kooptian kooptian = checkNotNull(this.kooptian.get(), "null kooptian, yet non-null imp state");
    ImpState persisted =
        Optional.ofNullable(this.persistedState.get()).map(ImpTask::impState).orElse(null);
    if (persisted != null && persisted.version() >= current.version()) {
      if (persisted.version() > current.version()) {
        // we persisted a state that got... reverted?
        Alert.builder()
            .severity(Alert.Severity.ERROR)
            .affecting(kooptian)
            .about("imp state updated from higher version to lower version! %s".formatted(kooptian))
            .saying("persisted=%s, local=%s".formatted(this.persistedState, currentState))
            .send(alerter);
        logger.atSevere().log("local state was updated from higher version to lower version!");
      }
      return;
    }
    try {
      db.of(kooptian).updateImp(current);
      this.persistedState.updateAndGet(
          (otherState) -> {
            if (otherState != null && otherState.impState().version() > current.version()) {
              logger.atSevere().log("it seems like more than one thread is persisting state!");
            }
            return task;
          });
      if (current.status() == ImpStatus.TERMINATED) {
        logger.atInfo().log("persisted terminal state to DB for import %s", current.requestId());
        shouldPauseNowOrWasMarkedAsCompleteInDb.trigger();
      } else {
        logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log(
            "persisted version %s", current.version());
      }
    } catch (Exception exception) {
      logger.atSevere().withCause(exception).log(
          "unable to persist %s to ktdb, pausing for 5s; will keep trying", current);
      Threads.sleepInterruptibly(Duration.ofSeconds(5));
    }
  }

  public ImpAttempt.Result runRequest(ImpAttempt.RequestId requestId, Instant timeout) {
    checkState(started.get(), "not yet started");
    ImpAttempt refresh =
        db.getImpAttempt(requestId)
            .orElseThrow(() -> ClientException.saying("no such refresh request: %s", requestId));
    checkState(
        kooptian.compareAndSet(null, refresh.request().kooptian()),
        "already tried to run a request");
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
      logger.atInfo().log("import did not terminate, returning MORE_TO_DO; request = %s", request);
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
      ImpSpec target, ImpState state, boolean hasPastImp, Instant timeout) {
    if (hasPastImp) {
      logger.atInfo().log(
          "enqueued an import rerun for %s (history and blob omitted): %s",
          target.kooptian(), state.withoutFailures().withoutBlobFromHostfully());
    } else {
      logger.atInfo().log("enqueued a first-time import for %s", target.kooptian());
    }
    events.add(new ImpTaskInit(target, state, hasPastImp, timeout));
    shouldPauseNowOrWasMarkedAsCompleteInDb.awaitInterruptibly(
        Duration.between(clock.rightNow(), timeout));
    return Optional.ofNullable(currentState.get()).map(ImpTask::impState);
  }

  private void runTaskToCompletion() {
    while (Optional.ofNullable(currentState.get())
            .map(t -> t.impState().status())
            .orElse(ImpStatus.NOT_YET_STARTED)
        != ImpStatus.TERMINATED) {
      ImpEvent event;
      try {
        event = events.take();
      } catch (InterruptedException e) {
        logger.atInfo().log(
            "exiting %s loop because interruption requested", Thread.currentThread().getName());
        Thread.currentThread().interrupt();
        break;
      }
      logger.atInfo().log("handling event %s", event);
      try {
        switch (event) {
          case ImpTaskInit init -> onImpTaskInit(init);
          case MaxFailuresReached failure -> onMaxFailuresReached(failure);
          case TaskletCompletion result -> onTaskletCompletion(result);
        }
      } catch (Exception e) {
        Optional.ofNullable(kooptian.get())
            .map(k -> Alert.builder().severity(Alert.Severity.ERROR).affecting(k))
            .orElse(Alert.builder().severity(Alert.Severity.ERROR).affectingSomeone())
            .about(
                "error when running import for %s"
                    .formatted(
                        Optional.ofNullable(kooptian.get())
                            .map(Kooptian::toString)
                            .orElse("unknown Kooptian")))
            .saying(
                "error msg: %s, stack trace: %s"
                    .formatted(e.getMessage(), Throwables.getStackTraceAsString(e)))
            .send(alerter);
      }
    }
    logger.atInfo().log("event handling loop is exiting");
  }

  private void onTaskletCompletion(TaskletCompletion result) {
    ImpTask newState =
        currentState.updateAndGet(
            t ->
                t.withImpState(result.transformation().transform(t))
                    .withTaskletRemoved(result.tasklet()));
    if (newState.impState().status() == ImpStatus.TERMINATED) {
      taskletLoops.forEach(t -> t.cancel(true));
    } else if (newState.tasklets().isEmpty()) {
      if (newState.onceTaskletsCompleted() == OnceTaskletsCompleted.SAVE_AND_QUIT) {
        taskletLoops.forEach(t -> t.cancel(true));
        logger.atInfo().log("reached a checkpoint, shutting down");
        Future<?> checkpointTask = dbWriter.submit(this::persistOnceIfNecessary);
        try {
          checkpointTask.get();
        } catch (ExecutionException e) {
          logger.atSevere().log("checkpoint task failed");
          throw new RuntimeException(e.getCause());
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          logger.atWarning().log("exiting due to interrupt");
        }
        shouldPauseNowOrWasMarkedAsCompleteInDb.trigger();
        return;
      }
      ImpStepper.NextSteps next = stepper.getNextSteps(currentState.get());
      currentState.updateAndGet(t -> t.withTasklets(next.tasklets(), next.onceTaskletsCompleted()));
      spawn(next.tasklets());
    }
  }

  private void onMaxFailuresReached(MaxFailuresReached failure) {
    currentState.updateAndGet(
        t ->
            t.withImpState(
                t.impState()
                    .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED)
                    .withFailure(
                        failure.e instanceof ReadableException he
                            ? he.getMessage()
                            : "%s: %s: %s"
                                .formatted(
                                    failure.e.getClass(),
                                    failure.e.getMessage(),
                                    Throwables.getStackTraceAsString(failure.e)))));
    taskletLoops.forEach(t -> t.cancel(true));
  }

  private void onImpTaskInit(ImpTaskInit init) {
    ImpTask task =
        new ImpTask(
                init.target(),
                init.impState().withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.IN_PROGRESS),
                init.target().kooptian().usernameOfClonee().isPresent()
                    ? VendorFetchHint.SKIP_FETCH
                    : VendorFetchHint.WITH_FETCH)
            .withAvailability(ImpTask.TaskAvailability.CLAIMED);
    checkState(
        currentState.compareAndSet(null, task),
        "tried to init imp more than once; attempted to set state to: %s",
        task);
    ImpStepper.NextSteps next = stepper.getNextSteps(currentState.get());
    currentState.updateAndGet(t -> t.withTasklets(next.tasklets(), next.onceTaskletsCompleted()));
    spawn(next.tasklets());
  }

  private void spawn(ImmutableList<ImpTasklet> tasklets) {
    tasklets.forEach(
        tasklet -> {
          Future<?> attempt = taskletRunner.submit(withRetry(tasklet));
          everyLoop.add(attempt);
          taskletLoops.add(attempt);
        });
  }

  private Runnable withRetry(ImpTasklet tasklet) {
    return () -> {
      boolean failedEver = false;
      while (true) {
        ThreadFlag threadFlag;
        try {
          ImpStateTransformer transformation = tasklet.step().prepareTransformation();
          events.add(new TaskletCompletion(tasklet, transformation));
          if (failedEver) {
            logger.atInfo().log("tasklet recovered: %s", tasklet.id());
          }
          break;
        } catch (InterruptedException e) {
          threadFlag = ThreadFlag.INTERRUPTED;
        } catch (Exception e) {
          failedEver = true;
          int failures = this.failures.incrementAndGet();
          if (failures >= maxCumulativeFailures || e instanceof ReadableException) {
            ImpSpec request = currentState.get().request();
            if (e instanceof ReadableException r && r.prepareToAlert()
                || !(e instanceof ReadableException)) {
              Alert.builder()
                  .severity(Alert.Severity.ERROR)
                  .affecting(request.kooptian())
                  .about(createFailureNotificationKey(request))
                  .saying(
                      """
                      %s is aborting task %s due to max failures limit or ReadableException: "%s"

                      Stack trace:

                      %s"""
                          .formatted(
                              Thread.currentThread().getName(),
                              tasklet.id(),
                              request.toString(),
                              Throwables.getStackTraceAsString(e)))
                  .send(alerter);
            }
            events.add(new MaxFailuresReached(tasklet, e));
            break;
          }
          logger.atSevere().withCause(e).log("tasklet failed: %s", tasklet.id());
          threadFlag = Threads.sleepInterruptibly(delayAfterFailure);
        }
        if (threadFlag == ThreadFlag.INTERRUPTED) {
          logger.atInfo().log(
              "%s quitting tasklet because interruption requested: %s",
              Thread.currentThread().getName(), tasklet);
          Thread.currentThread().interrupt();
          break;
        }
      }
    };
  }

  sealed interface ImpEvent {}

  record ImpTaskInit(ImpSpec target, ImpState impState, boolean hasPastImp, Instant timeout)
      implements ImpEvent {}

  private record MaxFailuresReached(ImpTasklet tasklet, Exception e) implements ImpEvent {}

  private record TaskletCompletion(ImpTasklet tasklet, ImpStateTransformer transformation)
      implements ImpEvent {}
}
