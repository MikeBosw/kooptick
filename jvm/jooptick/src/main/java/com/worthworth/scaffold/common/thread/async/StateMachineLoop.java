package com.worthworth.scaffold.common.thread.async;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.google.inject.assistedinject.Assisted;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.common.thread.Threads;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.BlockingDeque;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Supplier;
import java.util.stream.Stream;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * A component for polling and iterating on an indefinite stream of tasks pertaining to some entity,
 * such as a human-requested download, a computer-requested alert, or video compression, etc.
 *
 * <p>NB: assumes we are running exactly one instance of this particular StateMachineLoop, not just
 * in the process, but in the whole system.
 */
@Singleton
public final class StateMachineLoop<R> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final String name;
  private final StateMachine<R> stateMachine;
  private final Supplier<Stream<R>> entityPoller;
  private final Shutdown shutdown;
  private final WallClock clock;
  private final ScheduledExecutorService mutator;
  private final ScheduledExecutorService workPollExecutor;
  private final BlockingDeque<R> inNeedOfAttention;
  private volatile boolean initialized = false;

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
     * Creates a {@link StateMachineLoop} that, once {@link #start()} has been called, polls every 5
     * seconds for potential work and dispatches it to the {@link StateMachine}. More precisely,
     * references of type {@link R} are dispatched, which refer to the entities for which work may
     * be required. The {@link StateMachine} decides what work to do for each such entity.
     *
     * @param entityName the name of the type of entity for which work is performed, e.g., "alert"
     * @param stateMachine the brain that kicks off work and tracks what needs to be done
     * @param entityPoller a way to query for entities for which work may need to be done
     */
    public <R> StateMachineLoop<R> create(
        String entityName, StateMachine<R> stateMachine, Supplier<Stream<R>> entityPoller) {
      return new StateMachineLoop<>(entityName, stateMachine, entityPoller, shutdown, clock);
    }
  }

  @Inject
  StateMachineLoop(
      @Assisted String name,
      @Assisted StateMachine<R> stateMachine,
      @Assisted Supplier<Stream<R>> entityPoller,
      Shutdown shutdown,
      WallClock clock) {
    this.name = name;
    this.stateMachine = stateMachine;
    this.entityPoller = entityPoller;
    this.shutdown = shutdown;
    this.clock = clock;
    mutator = Threads.newSingleThreadScheduledExecutor(name + "-state-mutation-thread");
    workPollExecutor = Threads.newSingleThreadScheduledExecutor(name + "-work-polling-thread");
    inNeedOfAttention = new LinkedBlockingDeque<>(20000);
    shutdown.addCeremony("stop-%s-state-machine-loop".formatted(name), this::stop);
  }

  public void start() {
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
    workPollExecutor.scheduleWithFixedDelay(this::pollForWork, 10, 5, TimeUnit.SECONDS);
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
            logger.atSevere().atMostEvery(15, TimeUnit.SECONDS).log(
                "took more than 5 seconds to iterate on %s task: %s", name, ref);
          } else if (seconds > 3) {
            logger.atWarning().atMostEvery(60, TimeUnit.SECONDS).log(
                "took more than 2 seconds to iterate on %s task: %s", name, ref);
          } else if (seconds > 1) {
            logger.atInfo().atMostEvery(120, TimeUnit.SECONDS).log(
                "took more than 1 second to iterate on %s task: %s", name, ref);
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

  private void returnToQueue(R ref) {
    logger.atInfo().log("re-enqueuing for further attention: %s", ref);
    inNeedOfAttention.add(ref);
  }

  private void pollForWork() {
    checkState(initialized, "%s pollForWork somehow called before init", name);
    AtomicReference<Boolean> workAvailable = new AtomicReference<>();
    entityPoller.get().peek(ignored -> workAvailable.set(true)).forEach(inNeedOfAttention::add);
    if (!workAvailable.get()) {
      logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log(
          "no %s requires work to be done right now", name);
    }
  }

  private void stop() {
    mutator.shutdownNow();
    workPollExecutor.shutdownNow();
  }
}
