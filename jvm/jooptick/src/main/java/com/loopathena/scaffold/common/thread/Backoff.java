package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Ordering;
import com.google.inject.assistedinject.Assisted;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

/**
 * An imperfect utility for increasing backoff when errors arise and decreasing when they cease.
 *
 * <p>The imperfection arises in multithreaded contexts, where some threads may be blocked for
 * longer than necessary after the service (whatever the service may be) recovers because they don't
 * notice that some other thread has achieved a breakthrough.
 *
 * <p>There is furthermore some raciness between the {@link #ok}/{@link #failed} methods and the
 * {@link #await} method that I haven't analyzed.
 */
public final class Backoff {
  private static final BackoffStrategy QUADRATIC_STRATEGY = quadraticStrategy(Duration.ZERO);
  private final AtomicReference<Duration> backoff;
  private final Sleeper sleeper;
  private final BackoffStrategy strategy;

  @Inject
  Backoff(@Assisted Sleeper sleeper, BackoffStrategy strategy) {
    backoff = new AtomicReference<>(strategy.computeDelay(Duration.ZERO, MostRecentStatus.OK));
    this.sleeper = sleeper;
    this.strategy = strategy;
  }

  private static BackoffStrategy quadraticStrategy(Duration min) {
    checkArgument(!min.isNegative(), "negative minimum duration: %s", min);
    return (previous, status) ->
        Ordering.natural()
            .max(
                min,
                switch (status) {
                  case OK -> Duration.ofSeconds(previous.toSeconds() / 2);
                  case ERROR -> Duration.ofSeconds(previous.toSeconds() * 2);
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

  /**
   * Runs the given command after waiting the appropriate amount based on recent errors / successes.
   * If the command throws an exception related to interruption, <b>swallows</b> the exception and
   * returns {@link Wait#INTERRUPTED}. If the command throws an exception not related to
   * interruption, increases the backoff appropriately and <b>rethrows</b> that exception. If the
   * command does not throw an exception, decreases the backoff appropriately.
   */
  public Wait awaitAndTry(Interruptible cmd) throws RuntimeException {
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
        return Wait.INTERRUPTED;
      }
      failed();
      throw e;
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

  private interface BackoffStrategy {
    Duration computeDelay(Duration previous, MostRecentStatus status);
  }

  public interface Factory {
    /**
     * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x
     * each time there's a success, with a minimum increment of 1 second and a minimum backoff of 0.
     * (If there are no errors, there is no backoff.)
     */
    default Backoff quadratic() {
      return create(QUADRATIC_STRATEGY);
    }

    Backoff create(BackoffStrategy strategy);

    /**
     * Backs off at delays that increase by 2x each time there's an error and that decrease by 2x
     * each time there's a success, with a minimum increment of 1 second and the specified minimum
     * backoff. (Even if there are no errors, there is a backoff.)
     */
    default Backoff quadratic(Duration minimumInterval) {
      return create(quadraticStrategy(minimumInterval));
    }
  }

  private record DelayStatus(Duration delay, MostRecentStatus status) {
    private DelayStatus() {
      this(Duration.ZERO, MostRecentStatus.OK);
    }
  }
}
