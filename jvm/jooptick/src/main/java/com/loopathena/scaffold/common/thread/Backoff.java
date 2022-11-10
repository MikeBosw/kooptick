package com.loopathena.scaffold.common.thread;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

public final class Backoff {
  private static final BackoffStrategy QUADRATIC_STRATEGY =
      (previous, status) ->
          switch (status) {
            case OK -> Duration.ofSeconds(previous.toSeconds() / 2);
            case ERROR -> Duration.ofSeconds(previous.toSeconds() * 2);
          };

  private final AtomicReference<Duration> delay = new AtomicReference<>(Duration.ZERO);
  private final Sleeper sleeper;
  private final BackoffStrategy strategy;

  @Inject
  Backoff(Sleeper sleeper, BackoffStrategy strategy) {
    this.sleeper = sleeper;
    this.strategy = strategy;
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
    Backoff create(BackoffStrategy strategy);

    default Backoff quadratic() {
      return create(QUADRATIC_STRATEGY);
    }
  }
}
