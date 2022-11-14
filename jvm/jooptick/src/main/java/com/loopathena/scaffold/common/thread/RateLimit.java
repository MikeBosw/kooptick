package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Ordering;
import com.google.inject.assistedinject.Assisted;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Deque;
import java.util.LinkedList;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import javax.annotation.Nullable;
import javax.inject.Inject;

public final class RateLimit {
  private final Deque<Instant> calls;
  private final Lock callsLock = new ReentrantLock();

  private final int maxCalls;
  private final Duration window;
  private final Sleeper sleeper;
  private final WallClock clock;
  private final Optional<RateLimit> child;

  @Inject
  RateLimit(@Assisted Duration window, @Assisted int maxCalls, Sleeper sleeper, WallClock clock) {
    this(window, maxCalls, sleeper, clock, null);
  }

  RateLimit(
      Duration window, int maxCalls, Sleeper sleeper, WallClock clock, @Nullable RateLimit child) {
    checkArgument(maxCalls > 0);
    this.sleeper = sleeper;
    this.maxCalls = maxCalls;
    this.window = window;
    this.clock = clock;
    this.calls = new LinkedList<>();
    this.child = Optional.ofNullable(child);
  }

  /** Gets permission to execute the rate-limited task. Returns whether permission was granted. */
  public boolean tryAcquire() {
    return acquireOrGetTimeToWait().isZero();
  }

  /**
   * Gets permission to execute the rate-limited task, waiting as necessary. Returns whether the
   * wait was interrupted.
   */
  public ThreadFlag acquireReturningFlag() {
    try {
      sleeper.sleep(acquireOrGetTimeToWait());
      return ThreadFlag.UNINTERRUPTED;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return ThreadFlag.INTERRUPTED;
    }
  }

  /**
   * Gets permission to execute the rate-limited task, waiting as necessary. Throws {@link
   * InterruptedException} if interrupted.
   */
  public void acquireThrowing() throws InterruptedException {
    sleeper.sleep(acquireOrGetTimeToWait());
  }

  /**
   * Returns how much time needs to be waited. If {@link Duration#isZero}, the call can proceed and
   * counts against the rate limit. Otherwise, the call cannot proceed but does not count against
   * the rate limit.
   */
  public Duration acquireOrGetTimeToWait() {
    try {
      callsLock.lock();
      Instant now = clock.rightNow();
      // first prune the calls outside the window
      calls.removeIf(call -> Duration.between(call, now).compareTo(window) > 0);
      Duration childDelay =
          child.map(RateLimit::getTimeToWaitWithoutSpending).orElse(Duration.ZERO);
      if (calls.size() < maxCalls) {
        if (childDelay.isPositive()) {
          return childDelay;
        }
        forceConsumeOne(now);
        return Duration.ZERO;
      }
      return Ordering.natural()
          .max(
              Ordering.natural()
                  .max(window.minus(Duration.between(calls.getFirst(), now)), Duration.ZERO),
              childDelay);
    } finally {
      callsLock.unlock();
    }
  }

  private Duration getTimeToWaitWithoutSpending() {
    try {
      callsLock.lock();
      Instant now = clock.rightNow();
      // first prune the calls outside the window
      calls.removeIf(call -> Duration.between(call, now).compareTo(window) > 0);
      if (calls.size() < maxCalls) {
        return Duration.ZERO;
      }
      return Ordering.natural()
          .max(window.minus(Duration.between(calls.getFirst(), now)), Duration.ZERO);
    } finally {
      callsLock.unlock();
    }
  }

  private void forceConsumeOne(Instant now) {
    try {
      callsLock.lock();
      calls.add(now);
      child.ifPresent(child -> child.forceConsumeOne(now));
    } finally {
      callsLock.unlock();
    }
  }

  public void consumeMax() {
    try {
      callsLock.lock();
      for (int i = 0; i <= maxCalls; i++) {
        tryAcquire();
      }
    } finally {
      callsLock.unlock();
    }
  }

  public RateLimit compose(RateLimit limit) {
    return new RateLimit(window, maxCalls, sleeper, clock, limit);
  }

  public interface Factory {
    RateLimit create(Duration window, int maxCalls);

    default Composer compose(Duration window, int maxCalls) {
      return new Composer(this, window, maxCalls);
    }
  }

  public static class Composer {
    private final Factory factory;
    private final AtomicReference<RateLimit> limit;

    private Composer(Factory factory, Duration initWindow, int initMaxCalls) {
      this.limit = new AtomicReference<>(factory.create(initWindow, initMaxCalls));
      this.factory = factory;
    }

    public Composer compose(Duration window, int maxCalls) {
      this.limit.updateAndGet(rate -> rate.compose(factory.create(window, maxCalls)));
      return this;
    }

    public RateLimit create() {
      return limit.get();
    }
  }
}
