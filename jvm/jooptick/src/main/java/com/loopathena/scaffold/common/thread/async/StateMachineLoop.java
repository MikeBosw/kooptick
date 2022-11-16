package com.loopathena.scaffold.common.thread.async;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.inject.assistedinject.Assisted;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * A component for polling and iterating on an indefinite stream of tasks pertaining to some entity,
 * such as a human-requested download, a computer-requested alert, the compression of a video, etc.
 *
 * <p>NB: assumes we are running exactly one instance of this particular StateMachineLoop, not just
 * in the process, but in the whole system.
 *
 * @see StateMachine
 */
@Singleton
public final class StateMachineLoop<R> {
  private static final FluentLogger logger = forEnclosingClass();

  private final ConcurrentMap<String, Instant> logTimeByKey = Maps.newConcurrentMap();
  private final String name;
  private final StateMachine<R> stateMachine;
  private final Shutdown shutdown;
  private final WallClock clock;
  private final ScheduledExecutorService mutator;
  private final ScheduledExecutorService workPollExecutor;
  private final BlockingDeque<R> inNeedOfAttention;
  private final AtomicBoolean initializing = new AtomicBoolean();
  private volatile boolean initialized;

  @Inject
  StateMachineLoop(
      @Assisted String name,
      @Assisted StateMachine<R> stateMachine,
      WallClock clock,
      Shutdown shutdown) {
    this.clock = clock;
    this.shutdown = shutdown;
    this.name = name;
    this.stateMachine = stateMachine;
    mutator = Threads.newSingleThreadScheduledExecutor(name + "-state-mutation-thread", shutdown);
    workPollExecutor =
        Threads.newSingleThreadScheduledExecutor(name + "-work-polling-thread", shutdown);
    inNeedOfAttention = new LinkedBlockingDeque<>(20000);
  }

  public void start() {
    if (!initializing.compareAndSet(false, true)) {
      return;
    }
    try {
      mutator.submit(stateMachine::init).get();
    } catch (InterruptedException e) {
      logger.atInfo().log("%s start was interrupted, exiting early", name);
      Thread.currentThread().interrupt();
      return;
    } catch (ExecutionException e) {
      throw new RuntimeException("could not init %s state machine".formatted(name), e);
    }
    initialized = true;
    logger.atInfo().log("%s init has completed; will now get to work", name);
    mutator.submit(this::runForever);
    workPollExecutor.scheduleWithFixedDelay(
        this::pollForWork, 0, stateMachine.polling().interval().toMillis(), TimeUnit.MILLISECONDS);
  }

  private void runForever() {
    if (!initialized) {
      logger.atSevere().log("somehow called %s runForever before init, will shut down", name);
      shutdown.initiate();
    }
    while (true) {
      try {
        R ref = inNeedOfAttention.take();
        try {
          Instant whenStarted = clock.rightNow();
          stateMachine.step(ref, () -> returnToQueue(ref));
          long seconds = Duration.between(whenStarted, clock.rightNow()).abs().getSeconds();
          if (seconds > 6) {
            atMostEvery(Duration.ofSeconds(15))
                .key("5s-iteration")
                .run(
                    () ->
                        logger.atSevere().log(
                            "took more than 5 seconds to iterate on %s task: %s", name, ref));
          } else if (seconds > 3) {
            atMostEvery(Duration.ofMinutes(1))
                .key("2s-iteration")
                .run(
                    () ->
                        logger.atWarning().log(
                            "took more than 2 seconds to iterate on %s task: %s", name, ref));
          } else if (seconds > 1) {
            atMostEvery(Duration.ofMinutes(2))
                .key("1s-iteration")
                .run(
                    () ->
                        logger.atInfo().log(
                            "took more than 1 second to iterate on %s task: %s", name, ref));
          }
        } catch (Exception e) {
          logger.atSevere().withCause(e).log(
              "failed to attend to %s; pausing for 10s: %s", name, ref);
          // This wait is the exception, not the rule. It's not a busy-wait problem.
          //noinspection BusyWait
          Thread.sleep(Duration.ofSeconds(10).toMillis());
        }
      } catch (InterruptedException e) {
        logger.atInfo().log("email service loop exiting due to interrupt");
        Thread.currentThread().interrupt();
        break;
      }
    }
  }

  private void pollForWork() {
    checkState(initialized, "%s pollForWork somehow called before init", name);
    Collection<R> toExamine;
    try {
      toExamine = stateMachine.polling().queryEntitiesToExamine();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("trouble in pollForWork (%s)", name);
      try {
        Thread.sleep(Duration.ofSeconds(5).toMillis() + (long) (Math.random() * 1000));
      } catch (InterruptedException ex) {
        Thread.currentThread().interrupt();
        throw new RuntimeException(ex);
      }
      return;
    }
    inNeedOfAttention.addAll(toExamine);
    atMostEvery(Duration.ofHours(1))
        .key("workload")
        .run(
            () -> {
              if (toExamine.isEmpty()) {
                logger.atInfo().log(
                    "%s has no items to inspect for work to be done".formatted(name));
              } else {
                logger.atInfo().log(
                    "%s has %s items to inspect for work to be done"
                        .formatted(name, toExamine.size()));
              }
            });
  }

  private void returnToQueue(R ref) {
    logger.atInfo().log("re-enqueuing for further attention: %s", ref);
    inNeedOfAttention.add(ref);
  }

  /** Causes this loop to wake up and check for work to be done pertaining to the given entity. */
  public void addWork(R entity) {
    inNeedOfAttention.add(entity);
  }

  @Singleton
  public static final class Factory {
    private final Shutdown shutdown;
    private final WallClock clock;

    @Inject
    Factory(Shutdown shutdown, WallClock clock) {
      this.shutdown = shutdown;
      this.clock = clock;
    }

    /**
     * Creates a {@link StateMachineLoop} that, once {@link #start()} has been called, polls for
     * potential work and dispatches it to the {@link StateMachine}. More precisely, references of
     * type {@link R} are dispatched, which refer to the entities for which work may or may not be
     * required. The {@link StateMachine} decides what work to do for each such entity.
     *
     * @param entityName the name of the type of entity for which work is performed, e.g., "alert"
     * @param stateMachine the brain that kicks off work and tracks what needs to be done
     */
    public <R> StateMachineLoop<R> create(String entityName, StateMachine<R> stateMachine) {
      return new StateMachineLoop<>(entityName, stateMachine, clock, shutdown);
    }
  }

  interface WithKey {
    void run(Runnable runnable);
  }

  interface AtMostEvery {
    WithKey key(String key);
  }

  AtMostEvery atMostEvery(Duration interval) {
    return ((key) ->
        (logCmd) -> {
          Instant now = clock.rightNow();
          Instant update =
              logTimeByKey.compute(
                  key,
                  (s, lastLogTime) -> {
                    if (lastLogTime == null) {
                      return now;
                    }
                    Duration sinceLastLog = Duration.between(lastLogTime, now);
                    if (sinceLastLog.toMillis() >= interval.toMillis()) {
                      return now;
                    }
                    return lastLogTime;
                  });
          if (update != now) {
            return;
          }
          logCmd.run();
        });
  }
}
