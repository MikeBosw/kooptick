package com.loopathena.scaffold.common.time.testing;

import com.google.inject.Singleton;
import com.loopathena.scaffold.common.time.WallClock;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.concurrent.atomic.AtomicReference;

/**
 * A thread-safe controllable and predictable clock that increments the time by one second whenever
 * {@link FakeClock#instant} is called, with support for freezing and thawing time. The initial
 * "current" time is the epoch.
 */
@Singleton
public final class FakeClock extends Clock implements WallClock {

  private static final AtomicReference<Instant> now = new AtomicReference<>();

  private volatile boolean frozen;

  public FakeClock() {
    now.set(Instant.ofEpochMilli(0));
  }

  @Override
  public ZoneId getZone() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Clock withZone(ZoneId zone) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  /** Returns the "current" time, then increments time by one second. This operation is atomic. */
  @Override
  public Instant instant() {
    return now.getAndUpdate(i -> frozen ? i : i.plus(Duration.ofSeconds(1)));
  }

  /** Sets the current time. */
  public void set(Instant newNow) {
    now.set(newNow);
  }

  /**
   * Stops time from incrementing. <br>
   * <br>
   * Normally, time would increment by one second whenever {@link #instant} was called.
   */
  public FakeClock freeze() {
    frozen = true;
    return this;
  }

  /**
   * Thaws the clock. Allows time to resume incrementing. <br>
   * <br>
   * Time will then increment by one second whenever {@link #instant} is called.
   */
  public void thaw() {
    frozen = false;
  }

  @Override
  public Instant rightNow() {
    return instant();
  }
}
