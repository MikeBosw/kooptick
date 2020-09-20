package com.kooptick.jooptick.common.thread;

import com.google.inject.assistedinject.Assisted;
import com.kooptick.jooptick.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Deque;
import java.util.LinkedList;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;

public final class RateLimit {
  private final Deque<Instant> calls;
  private final ReentrantLock callsLock = new ReentrantLock();

  private final int maxCalls;
  private final Duration window;
  private final WallClock clock;

  @Inject
  RateLimit(@Assisted Duration window, @Assisted int maxCalls, WallClock clock) {
    this.maxCalls = maxCalls;
    this.window = window;
    this.clock = clock;
    this.calls = new LinkedList<>();
  }

  /** Gets permission to execute the rate-limited task. Returns whether permission was granted. */
  public boolean acquirePermission() {
    try {
      callsLock.lock();
      Instant now = clock.rightNow();
      calls.removeIf(call -> Duration.between(call, now).compareTo(window) > 0);
      if (calls.size() >= maxCalls) {
        return false;
      }
      calls.add(now);
      return true;
    } finally {
      callsLock.unlock();
    }
  }

  public void consumeMax() {
    try {
      callsLock.lock();
      for (int i = 0; i <= maxCalls; i++) {
        acquirePermission();
      }
    } finally {
      callsLock.unlock();
    }
  }

  public interface Factory {
    RateLimit create(Duration window, int maxCalls);
  }
}
