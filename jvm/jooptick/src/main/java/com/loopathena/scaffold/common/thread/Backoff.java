package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Ordering;
import com.google.inject.assistedinject.Assisted;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

public final class Backoff {
  private static final BackoffStrategy QUADRATIC_STRATEGY = quadraticStrategy(Duration.ZERO);
  private final AtomicReference<Duration> delay = new AtomicReference<>(Duration.ZERO);
  private final Sleeper sleeper;
  private final BackoffStrategy strategy;

  @Inject
  Backoff(@Assisted Sleeper sleeper, BackoffStrategy strategy) {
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

  public void await(NewStatus status) throws InterruptedException {
    Duration duration = delay.updateAndGet(delay -> strategy.computeDelay(delay, status));
    if (duration.isZero()) {
      return;
    }
    sleeper.sleep(duration);
  }

  public enum NewStatus {
    OK,
    ERROR,
  }

  private interface BackoffStrategy {
    Duration computeDelay(Duration previous, NewStatus status);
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
}
