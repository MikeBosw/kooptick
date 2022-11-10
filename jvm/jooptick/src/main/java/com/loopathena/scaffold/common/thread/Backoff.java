package com.loopathena.scaffold.common.thread;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;

public final class Backoff {
  private static final BackoffStrategy QUADRATIC_STRATEGY =
      (previous, status) ->
          switch (status) {
            case OK -> Duration.ofSeconds(previous.toSeconds() / 2);
            case ERROR -> Duration.ofSeconds(previous.toSeconds() * 2);
          };

  private final AtomicReference<Duration> delay = new AtomicReference<>(Duration.ZERO);
  private final BackoffStrategy strategy;

  private Backoff(BackoffStrategy strategy) {
    this.strategy = strategy;
  }

  public static Backoff quadratic(Duration initial) {
    return new Backoff(QUADRATIC_STRATEGY);
  }

  public void await(NewStatus status) throws InterruptedException {
    Duration duration = delay.updateAndGet(delay -> strategy.computeDelay(delay, status));
    if (duration.isZero()) {
      return;
    }
    Thread.sleep(duration.toMillis());
  }

  public enum NewStatus {
    OK,
    ERROR,
  }

  private interface BackoffStrategy {
    Duration computeDelay(Duration previous, NewStatus status);
  }
}
