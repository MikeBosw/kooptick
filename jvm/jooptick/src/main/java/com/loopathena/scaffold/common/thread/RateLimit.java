package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.collect.Ordering;
import com.google.inject.assistedinject.Assisted;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Deque;
import java.util.LinkedList;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;

public final class RateLimit {
  private final Deque<Instant> calls;
  private final Lock callsLock = new ReentrantLock();

  private final int maxCalls;
  private final Duration window;
  private final Sleeper sleeper;
  private final WallClock clock;

  @Inject
  RateLimit(@Assisted Duration window, @Assisted int maxCalls, Sleeper sleeper, WallClock clock) {
    this.sleeper = sleeper;
    checkArgument(maxCalls > 0);
    this.maxCalls = maxCalls;
    this.window = window;
    this.clock = clock;
    this.calls = new LinkedList<>();
  }

  /** Gets permission to execute the rate-limited task. Returns whether permission was granted. */
  public boolean tryAcquire() {
    return getTimeToWait().isZero();
  }

  /** Gets permission to execute the rate-limited task, waiting as necessary. */
  public Wait acquire() {
    try {
      sleeper.sleep(getTimeToWait());
      return Wait.UNINTERRUPTED;
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      return Wait.INTERRUPTED;
    }
  }

  /** Returns how much time needs to be waited. If {@link Duration#isZero}, the call can proceed. */
  public Duration getTimeToWait() {
    try {
      callsLock.lock();
      Instant now = clock.rightNow();
      calls.removeIf(call -> Duration.between(call, now).compareTo(window) > 0);
      if (calls.size() < maxCalls) {
        calls.add(now);
        return Duration.ZERO;
      }
      return Ordering.natural()
          .max(window.minus(Duration.between(calls.getFirst(), now)), Duration.ZERO);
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

  public interface Factory {
    RateLimit create(Duration window, int maxCalls);
  }
}
