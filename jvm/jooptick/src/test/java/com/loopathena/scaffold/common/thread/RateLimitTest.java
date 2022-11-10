package com.loopathena.scaffold.common.thread;

import static org.junit.Assert.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.loopathena.scaffold.common.thread.testing.FakeSleeper;
import com.loopathena.scaffold.common.time.testing.FakeClock;
import java.time.Duration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class RateLimitTest {
  private FakeClock clock;
  private RateLimit rateLimit;

  @BeforeEach
  void setUp() {
    clock = new FakeClock();
    rateLimit = new RateLimit(Duration.ofHours(1), 10, new FakeSleeper(), clock);
  }

  @Test
  void acquirePermission_maxAttempts_permissionGranted() {
    clock.freeze();

    boolean result = true;
    for (int i = 0; i < 10; i++) {
      result &= rateLimit.tryAcquire();
    }

    assertTrue(result);
  }

  @Test
  void acquirePermission_tooManyAttempts_permissionDenied() {
    clock.freeze();

    boolean result = true;
    for (int i = 0; i < 10; i++) {
      result &= rateLimit.tryAcquire();
    }
    result &= rateLimit.tryAcquire();

    assertFalse(result);
  }

  @Test
  void acquirePermission_maxAttemptsWithVeryOldExtraAttempts_permissionGranted() {
    clock.freeze();

    for (int i = 0; i < 30; i++) {
      rateLimit.tryAcquire();
    }

    clock.set(clock.rightNow().plus(Duration.ofHours(3)));

    boolean result = true;
    for (int i = 0; i < 10; i++) {
      result &= rateLimit.tryAcquire();
    }

    assertTrue(result);
  }
}
