package com.loopathena.scaffold.common.thread;

import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.google.inject.assistedinject.Assisted;
import java.time.Duration;
import java.util.Optional;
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
  private ThreadFlag await() {
    Duration delay = this.backoff.get();
    if (delay.isZero()) {
      return Thread.currentThread().isInterrupted()
          ? ThreadFlag.INTERRUPTED
          : ThreadFlag.UNINTERRUPTED;
    }
    try {
      sleeper.sleep(delay);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return ThreadFlag.INTERRUPTED;
    }
    return ThreadFlag.UNINTERRUPTED;
  }

  public interface ThrowOrReturnInterruption {
    /**
     * In the case of an interruption-related exception, the thread's interruption flag will be set
     * to true. A {@link ThreadFlag} value is returned to indicate whether that happened.
     */
    AwaitAndTryWithHandlerReturning returningInterrupt();

    /**
     * In the case of an interruption-related exception, the thread's interruption flag will be set
     * to true. No {@link ThreadFlag} value is returned to indicate whether that happened.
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
      return new AwaitAndTryWithHandlerThrowing() {
        @Override
        public <T> Result<T> awaitAndTry(Retries retries, Interruptible<T> cmd)
            throws InterruptedException {
          Result<T> result = execute.awaitAndTry(retries, cmd);
          if (result.wasInterrupted()) {
            throw new InterruptedException();
          }
          return result;
        }
      };
    }
  }

  public interface AwaitAndTryWithHandlerIgnoring {
    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default <T> Result<T> awaitAndTry(Interruptible<T> cmd) {
      return awaitAndTry(Retries.of(0), cmd);
    }

    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default void awaitAndTry(Interruptible.Void cmd) {
      awaitAndTry(
          () -> {
            cmd.run();
            return null;
          });
    }

    /** See {@link #awaitAndTry(Retries, Interruptible)}. */
    default void awaitAndTry(Retries retries, Interruptible.Void cmd) {
      awaitAndTry(
          retries,
          () -> {
            cmd.run();
            return null;
          });
    }

    /**
     * Equivalent to {@link AwaitAndTryWithHandlerReturning#awaitAndTry} but swallows the return
     * value. The thread's interruption flag <b>will</b> be set even though no value is returned.
     */
    <T> Result<T> awaitAndTry(Retries retries, Interruptible<T> cmd);
  }

  public interface AwaitAndTryWithHandlerReturning {
    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default <T> Result<T> awaitAndTry(Interruptible<T> cmd) {
      return awaitAndTry(Retries.of(0), cmd);
    }

    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default ThreadFlag awaitAndTry(Interruptible.Void cmd) {
      return awaitAndTry(
              () -> {
                cmd.run();
                return null;
              })
          .threadFlag();
    }

    /** See {@link #awaitAndTry(Retries, Interruptible)}. */
    default ThreadFlag awaitAndTry(Retries retriesAfterFirstAttempt, Interruptible.Void cmd) {
      return awaitAndTry(
              retriesAfterFirstAttempt,
              () -> {
                cmd.run();
                return null;
              })
          .threadFlag();
    }

    /**
     * Runs the given command after waiting the appropriate amount based on recent errors /
     * successes. If the command throws an exception related to interruption, <b>swallows</b> the
     * exception and returns {@link ThreadFlag#INTERRUPTED}. If the command throws an exception not
     * related to interruption, which is to say, an actual error, increases the backoff
     * appropriately and either retries the command (if you have specified a non-zero number of
     * retry attempts) or <b>passes</b> that exception to the error handler specified by {@link
     * #ifAllRetriesFailDo} or {@link #ifAllRetriesFailDoLog}. If the command does not throw an
     * exception, decreases the backoff appropriately. Assume that no exception is ever thrown from
     * this method.
     */
    <T> Result<T> awaitAndTry(Retries retriesAfterFirstAttempt, Interruptible<T> cmd);
  }

  public interface AwaitAndTryWithHandlerThrowing {
    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default <T> Result<T> awaitAndTry(Interruptible<T> cmd) throws InterruptedException {
      return awaitAndTry(Retries.of(0), cmd);
    }

    /** Equivalent to {@link #awaitAndTry(Retries, Interruptible)} with 0 retries. */
    default void awaitAndTry(Interruptible.Void cmd) throws InterruptedException {
      awaitAndTry(
          () -> {
            cmd.run();
            return null;
          });
    }

    /** See {@link #awaitAndTry(Retries, Interruptible)}. */
    default void awaitAndTry(Retries retriesAfterFirstAttempt, Interruptible.Void cmd)
        throws InterruptedException {
      awaitAndTry(
          retriesAfterFirstAttempt,
          () -> {
            cmd.run();
            return null;
          });
    }

    /**
     * Runs the given command after waiting the appropriate amount based on recent errors /
     * successes. If the command throws an exception related to interruption, throws {@link
     * InterruptedException}. If the command throws an exception not related to interruption, which
     * is to say, an actual error, increases the backoff appropriately and either retries the
     * command (if you have specified a non-zero number of retry attempts) or <b>passes</b> that
     * exception to the error handler specified by {@link #ifAllRetriesFailDo} or {@link
     * #ifAllRetriesFailDoLog}. If the command does not throw an exception, decreases the backoff
     * appropriately.
     */
    <T> Result<T> awaitAndTry(Retries retries, Interruptible<T> cmd) throws InterruptedException;
  }

  /**
   * Equivalent to calling {@link #ifAllRetriesFailDo} with:<br>
   *
   * <pre>
   * ifAllRetriesFailDo((e) -> logger.atSevere().withCause(e).log(fmt, args))
   * </pre>
   */
  public ThrowOrReturnInterruption ifAllRetriesFailDoLog(String fmt, Object... args) {
    return ifAllRetriesFailDo((e) -> logger.atSevere().withCause(e).log(fmt, args));
  }

  /**
   * Configures the backoff to handle an error instead of propagating it. Note that {@code onError}
   * is only called if all retry attempts have failed or if there are no retry attempts allowed. The
   * error handler should <b>not</b>, itself, throw an error; doing so merely produces noisy log
   * messages.
   *
   * <p>For use with {@link AwaitAndTryWithHandlerReturning#awaitAndTry} or {@link
   * AwaitAndTryWithHandlerThrowing#awaitAndTry}:<br>
   * <br>
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDo((e) -> {log(e);
   * explode();}).returningInterrupt().awaitAndTry(cmd); }.
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorDo((e) -> {log(e);
   * explode();}).throwingInterrupt().awaitAndTry(cmd); }.
   */
  public ThrowOrReturnInterruption ifAllRetriesFailDo(Consumer<RuntimeException> onError) {
    return new ThrowOrReturnInterruptionImpl(
        new AwaitAndTryWithHandlerReturning() {
          @Override
          public <T> Result<T> awaitAndTry(Retries retriesAfterFirstAttempt, Interruptible<T> cmd) {
            return Backoff.this.awaitAndTry(cmd, onError, retriesAfterFirstAttempt, false);
          }
        });
  }

  /**
   * Runtime errors bubble up (yours to catch) instead of being passed to an error handler. Note
   * that an error is only thrown if all retries have been used up or if there are no retries
   * allowed. For use with {@link AwaitAndTryWithHandlerReturning#awaitAndTry} or {@link
   * AwaitAndTryWithHandlerThrowing#awaitAndTry}:<br>
   * <br>
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorThrow().returningInterrupt().awaitAndTry(cmd); }.
   *
   * <p>&nbsp;&nbsp;{@code backoff.ifErrorThrow().throwingInterrupt().awaitAndTry(cmd); }.
   */
  public ThrowOrReturnInterruption ifAllRetriesFailDoThrow() {
    return new ThrowOrReturnInterruptionImpl(
        new AwaitAndTryWithHandlerReturning() {
          @Override
          public <T> Result<T> awaitAndTry(Retries retries, Interruptible<T> cmd) {
            return Backoff.this.awaitAndTry(
                cmd,
                (e) -> {
                  throw e;
                },
                retries,
                true);
          }
        });
  }

  <E> Result<E> awaitAndTry(
      Interruptible<E> cmd,
      Consumer<RuntimeException> onError,
      Retries retries,
      boolean expectThrow) {
    int retriesLeft = retries.retries();
    while (true) {
      ThreadFlag threadFlag = await();
      if (threadFlag == ThreadFlag.INTERRUPTED) {
        return Result.of(threadFlag);
      }
      try {
        E value = cmd.run();
        ok();
        return Result.of(value, ThreadFlag.UNINTERRUPTED);
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        return Result.of(threadFlag);
      } catch (RuntimeException e) {
        if (Thread.currentThread().isInterrupted()) {
          return Result.of(ThreadFlag.INTERRUPTED);
        }
        if (e.getCause() instanceof InterruptedException) {
          Thread.currentThread().interrupt();
          return Result.of(ThreadFlag.INTERRUPTED);
        }
        failed();
        if (retriesLeft <= 0) {
          try {
            onError.accept(e);
          } catch (RuntimeException e2) {
            if (expectThrow) {
              throw e2;
            }
            UUID id = UUID.randomUUID();
            logger.atSevere().withCause(e).log("log-key " + id);
            logger.atSevere().withCause(e2).log(
                "error thrown from error handler; see above for original error with log-key " + id);
          }
          break;
        }
        logger.atSevere().withCause(e).log("request failure, %s retries left", retries);
        retriesLeft -= 1;
      }
    }
    return Result.of(
        Thread.currentThread().isInterrupted() ? ThreadFlag.INTERRUPTED : ThreadFlag.UNINTERRUPTED);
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
      return create(quadraticStrategy(minimum::acquireOrGetTimeToWait), logger);
    }
  }

  public static class Result<E> {
    private final Optional<E> value;
    private final ThreadFlag threadFlag;

    Result(Optional<E> value, ThreadFlag threadFlag) {
      this.value = value;
      this.threadFlag = threadFlag;
    }

    public static <E> Result<E> of(ThreadFlag threadFlag) {
      return new Result<>(Optional.empty(), threadFlag);
    }

    public static <E> Result<E> of(E value, ThreadFlag uninterrupted) {
      return new Result<>(Optional.ofNullable(value), uninterrupted);
    }

    /**
     * Can be empty if the command returned a null value. Always empty if {@link #wasInterrupted}.
     */
    public Optional<E> value() {
      return value;
    }

    /** Whether the command was interrupted. */
    public ThreadFlag threadFlag() {
      return threadFlag;
    }

    /** Whether the command was interrupted. */
    public boolean wasInterrupted() {
      return threadFlag.wasInterrupted();
    }
  }
}
