package com.loopathena.scaffold.common.thread;

import com.google.common.collect.Ordering;
import java.time.Duration;
import java.util.function.Supplier;

public final class BackoffStrategies {
  static final BackoffStrategy QUADRATIC_STRATEGY = quadratic(() -> Duration.ZERO);

  public static BackoffStrategy quadratic(Supplier<Duration> min) {
    return (previous, status) ->
        Ordering.natural()
            .max(
                min.get(),
                switch (status) {
                  case OK -> Duration.ofSeconds(previous.toSeconds() / 2);
                  case ERROR -> Duration.ofSeconds(Math.max(previous.toSeconds() * 2, 1));
                });
  }

  public static BackoffStrategy quadratic() {
    return QUADRATIC_STRATEGY;
  }
}
