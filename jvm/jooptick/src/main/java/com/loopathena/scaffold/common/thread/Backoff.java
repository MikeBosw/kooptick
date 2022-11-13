package com.loopathena.scaffold.common.thread;

import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.google.inject.assistedinject.Assisted;
import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Consumer;
import java.util.function.Supplier;
import javax.inject.Inject;

/**
 * An imperfect utility for increasing backoff when errors arise and decreasing when they cease.
 *
 * <p>The imperfection arises due to raciness between the {@link #ok}/{@link #failed} methods and
 * the {@link #await} method that I haven't analyzed.
 */
public final class Backoff {
  private static final BackoffStrategy QUADRATIC_STRATEGY = quadraticStrategy(() -> Duration.ZERO);

  private final AtomicReference<Duration> backoff;
  private final Sleeper sleeper;
  private final BackoffStrategy strategy;
  private final FluentLogger logger;

  @Inject
  Backoff(Sleeper sleeper, @Assisted BackoffStrategy strategy, @Assisted FluentLogger logger) {
    backoff = new AtomicReference<>(Duration.ZERO);
    this.sleeper = sleeper;
    this.strategy = strategy;
    this.logger = logger;
  }

  private static BackoffStrategy quadraticStrategy(Supplier<Duration> min) {
    return (previous, status) ->
        Ordering.natural()
            .max(
                min.get(),
                switch (status) {
                  case OK -> Duration.ofSeconds(previous.toSeconds() / 2);
                  case ERROR -> Duration.ofSeconds(Math.max(previous.toSeconds() * 2, 1));
                });
  }

  /** Waits for the current backoff duration, as computed based on incoming failures and errors. */
  private Wait await() {
    Duration delay = this.backoff.get();
    if (delay.isZero()) {
      return Thread.currentThread().isInterrupted() ? Wait.INTERRUPTED : Wait.UNINTERRUPTED;
    }
    try {
      sleeper.sleep(delay);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return Wait.INTERRUPTED;
    }
    return Wait.UNINTERRUPTED;
  }

  public interface ThrowOrReturnInterruption {
    /**
     * In the case of an interruption-related exception, the thread's interruption flag will be set
     * to true. A {@link Wait} value is returned to indicate whether that happened.
     */
    AwaitAndTryWithHandlerReturning returningInterrupt();

    /**
     * In the case of an interruption-related exception, the thread's interruption flag will be set
     * to true. No {@link Wait} value is returned to indicate whether that happened.
     */
    AwaitAndTryWithHandlerIgnoring notCheckingInterrupt();

    /**
     * In the case of an interruption-related exception, {@link InterruptedException} will be
     * thrown.
     */
    AwaitAndTryWithHandlerThrowing throwingInterrupt();
  }

  private record ThrowOrReturnInterruptionImpl(AwaitAndTryWithHandlerReturning execute)
      implements ThrowOrReturnInterruption {
    @Override
    public AwaitAndTryWithHandlerReturning returningInterrupt() {
      return execute;
    }

    @Override
    public AwaitAndTryWithHandlerIgnoring notCheckingInterrupt() {
      return execute::awaitAndTry;
    }

    @Override
    public AwaitAndTryWithHandlerThrowing throwingInterrupt() {
      return (cmd) -> {
        Wait wait = execute.awaitAndTry(cmd);
        if (wait == Wait.INTERRUPTED) {
          throw new InterruptedException();
        }
      };
    }
  }

  public interface AwaitAndTryWithHandlerIgnoring {
    /**
     * Equivalent to {@link AwaitAndTryWithHandlerReturning#awaitAndTry} but swallows the return
     * value. The thread's interruption flag <b>will</b> be set even though no value is returned.
     */
    void awaitAndTry(Interruptible cmd);
  }

  public interface AwaitAndTryWithHandlerReturning {
    /**
     * Runs the given command after waiting the appropriate amount based on recent errors /
     * successes. If the command throws an exception related to interruption, <b>swallows</b> the
     * exception and returns {@link Wait#INTERRUPTED}. If the command throws an exception not
     * related to interruption, which is to say, an actual error, increases the backoff
     * appropriately and <b>passes</b> that exception to the error handler specified by {@link
     * #ifErrorDo} or {@link #ifErrorDoLog}. If the command does not throw an exception, decreases
     * the backoff appropriately. Assume that no exception is ever thrown from this method.
     */
    Wait awaitAndTry(Interruptible cmd);
  }

  public interface AwaitAndTryWithHandlerThrowing {
    /**
     * Runs the given command after waiting the appropriate amount based on recent errors /
     * successes. If the command throws an exception related to interruption, throws {@link
     * InterruptedException}. If the command throws an exception not related to interruption, which
     * is to say, an actual error, increases the backoff appropriately and <b>passes</b> that
     * exception to the error handler specified by {@link #ifErrorDo} or {@link #ifErrorDoLog}. If
     * the command does not throw an exception, decreases the backoff appropriately. Assume that no
     * exception is ever thrown from this method other than {@link InterruptedException}.
     */
    void awaitAndTry(Interruptible cmd) throws InterruptedException;
  }

  /**
   * For use with {@link AwaitAndTryWithHandlerReturning#awaitAndTry} or {@link
   * AwaitAndTryWithHandlerThrowing#awaitAndTry}:<br>
   * <br>
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDoLog(fmt, args).returningInterrupt().awaitAndTry(cmd); }.
   * <br>
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDoLog(fmt, args).throwingInterrupt().awaitAndTry(cmd); }.
   * <br>
   */
  public ThrowOrReturnInterruption ifErrorDoLog(String fmt, Object... args) {
    return ifErrorDo((e) -> logger.atSevere().withCause(e).log(fmt, args));
  }

  /**
   * For use with {@link AwaitAndTryWithHandlerReturning#awaitAndTry} or {@link
   * AwaitAndTryWithHandlerThrowing#awaitAndTry}:<br>
   * <br>
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDo((e) -> {log(e);
   * explode();}).returningInterrupt().awaitAndTry(cmd); }.
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDo((e) -> {log(e);
   * explode();}).throwingInterrupt().awaitAndTry(cmd); }.
   */
  public ThrowOrReturnInterruption ifErrorDo(Consumer<RuntimeException> onError) {
    return new ThrowOrReturnInterruptionImpl((cmd) -> this.awaitAndTry(cmd, onError));
  }

  Wait awaitAndTry(Interruptible cmd, Consumer<RuntimeException> onError) {
    Wait wait = await();
    if (wait == Wait.INTERRUPTED) {
      return wait;
    }
    try {
      cmd.run();
      ok();
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return wait;
    } catch (RuntimeException e) {
      if (Thread.currentThread().isInterrupted()) {
        return Wait.INTERRUPTED;
      }
      if (e.getCause() instanceof InterruptedException) {
        Thread.currentThread().interrupt();
        return Wait.INTERRUPTED;
      }
      failed();
      try {
        onError.accept(e);
      } catch (RuntimeException e2) {
        UUID id = UUID.randomUUID();
        logger.atSevere().withCause(e).log("log-key " + id);
        logger.atSevere().withCause(e2).log(
            "error thrown from error handler; see above for original error with log-key " + id);
      }
    }
    return Thread.currentThread().isInterrupted() ? Wait.INTERRUPTED : Wait.UNINTERRUPTED;
  }

  /** Marks the most recent status as an error and increases the backoff appropriately. */
  private void failed() {
    this.backoff.updateAndGet(delay -> strategy.computeDelay(delay, MostRecentStatus.ERROR));
  }

  /** Marks the most recent status as OK and decreases the backoff appropriately. */
  private void ok() {
    this.backoff.updateAndGet(delay -> strategy.computeDelay(delay, MostRecentStatus.OK));
  }

  public enum MostRecentStatus {
    OK,
    ERROR,
  }

  interface BackoffStrategy {
    Duration computeDelay(Duration previous, MostRecentStatus status);
  }

  interface Factory {
    Backoff create(BackoffStrategy strategy, FluentLogger logger);
  }

  public interface Backoffs extends Factory {
    /**
     * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x
     * each time there's a success, with a minimum increment of 1 second and a minimum backoff of 0.
     * (If there are no errors, there is no backoff.)
     */
    default Backoff quadratic(FluentLogger logger) {
      return create(QUADRATIC_STRATEGY, logger);
    }

    /**
     * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x
     * each time there's a success, with a minimum increment of 1 second and the specified minimum
     * backoff. (Even if there are no errors, there is a backoff.)
     */
    default Backoff quadratic(RateLimit minimum, FluentLogger logger) {
      return create(quadraticStrategy(minimum::getTimeToWait), logger);
    }
  }
}
