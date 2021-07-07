package com.worthworth.scaffold.common.thread;

import com.google.common.flogger.FluentLogger;
import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;

public final class Threads {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private Threads() {}

  /** Returns the interruption status; true if interrupted, false otherwise. */
  public static boolean sleepInterruptibly(Duration duration) {
    if (duration.isNegative() || duration.isZero()) {
      return false;
    }
    try {
      Thread.sleep(duration.toMillis());
      return false;
    } catch (InterruptedException e) {
      logger.atInfo().log("interrupted");
      Thread.currentThread().interrupt();
      return true;
    }
  }

  public static ScheduledExecutorService newSingleThreadScheduledExecutor(String threadName) {
    return Executors.newSingleThreadScheduledExecutor(r -> new Thread(r, threadName));
  }

  public static ExecutorService newSingleThreadExecutor(String threadName) {
    return Executors.newSingleThreadExecutor(r -> new Thread(r, threadName));
  }
}
