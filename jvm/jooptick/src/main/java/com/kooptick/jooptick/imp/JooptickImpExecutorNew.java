package com.kooptick.jooptick.imp;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkNotNull;
import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpSpec;
import com.kooptick.jooptick.entity.imp.ImpSpecAndState;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.error.ClientException;
import com.worthworth.scaffold.common.thread.IrreversibleCondition;
import com.worthworth.scaffold.common.thread.Threads;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

final class JooptickImpExecutorNew {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final int TASKLET_RUNNER_COUNT = 8;

  private final Ktdb db;
  private final WallClock clock;
  private final BlockingQueue<ImpEvent> events;
  private final IrreversibleCondition markedCompleteInDb;
  private final AtomicReference<ImpState> currentState;
  private final AtomicReference<ImpState> persistedState;
  private final AtomicReference<Kooptian> kooptian;
  private final ScheduledExecutorService dbWriter;
  private final ExecutorService mutator;
  private final ExecutorService taskletRunner;
  private final ConcurrentLinkedQueue<Future<?>> everyLoop;
  private final AtomicBoolean started;

  @Inject
  JooptickImpExecutorNew(Ktdb db, WallClock clock) {
    this.db = db;
    this.clock = clock;
    events = new LinkedBlockingQueue<>();
    markedCompleteInDb = new IrreversibleCondition("marked complete in DB");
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
            TASKLET_RUNNER_COUNT,
            r -> {
              var t = new Thread(r);
              t.setName("import-runner-%d".formatted(importThreadCount.incrementAndGet()));
              t.setDaemon(true);
              return t;
            });
    everyLoop = new ConcurrentLinkedQueue<>();
    started = new AtomicBoolean();
  }

  public void start() {
    checkState(started.compareAndSet(false, true), "already started");
    runTaskToCompletion();
    persistContinually();
    logger.atInfo().log("initialized");
  }

  public void stop() {
    everyLoop.forEach(loop -> loop.cancel(true));
    try {
      Thread.sleep(5000);
    } catch (InterruptedException ignored) {
      Thread.currentThread().interrupt();
    }
    mutator.shutdown();
    taskletRunner.shutdown();
  }

  private void runTaskToCompletion() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  private void persistContinually() {
    dbWriter.scheduleWithFixedDelay(this::persistOnceIfNecessary, 0, 500, TimeUnit.MILLISECONDS);
  }

  private void persistOnceIfNecessary() {
    ImpState state = currentState.get();
    if (state == null) {
      return;
    }
    Kooptian kooptian = checkNotNull(this.kooptian.get(), "null kooptian, yet non-null imp state");
    if (persistedState.get() != null && persistedState.get().version() >= state.version()) {
      if (persistedState.get().version() > state.version()) {
        logger.atSevere().log("local state was updated from higher version to lower version");
      }
      return;
    }
    try {
      db.of(kooptian).updateImp(state);
      persistedState.updateAndGet(
          (otherState) -> {
            if (otherState != null && otherState.version() > state.version()) {
              logger.atSevere().log("it seems like more than one thread is persisting state!");
            }
            return state;
          });
    } catch (Exception exception) {
      logger.atSevere().withCause(exception).log(
          "unable to persist %s to ktdb, pausing for 5s; will keep trying", state);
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
      ImpSpec target, ImpState impState, boolean hasPastImp, Instant timeout) {
    events.add(new ImpTaskInit(target, impState, hasPastImp, timeout));
    markedCompleteInDb.awaitInterruptibly();
    return Optional.ofNullable(currentState.get());
  }

  interface ImpEvent {}

  record ImpTaskInit(ImpSpec target, ImpState impState, boolean hasPastImp, Instant timeout)
      implements ImpEvent {}
}
