package com.worthworth.scaffold.common.thread;

import com.google.common.flogger.FluentLogger;
import java.time.Duration;

public final class Threads {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private Threads() {}

  public static void sleepInterruptibly(Duration duration) {
    try {
      Thread.sleep(duration.toMillis());
    } catch (InterruptedException e) {
      logger.atInfo().log("interrupted");
      Thread.currentThread().interrupt();
    }
  }
}
