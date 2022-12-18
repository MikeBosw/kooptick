package com.loopathena.scaffold.common.thread;

import com.google.common.base.Throwables;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.common.process.Shutdown;
import java.time.Duration;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;

public final class Threads {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private Threads() {}

  /** Returns the interruption status; true if interrupted, false otherwise. */
  public static ThreadFlag sleepInterruptibly(Duration duration) {
    if (duration.isNegative() || duration.isZero()) {
      return Thread.currentThread().isInterrupted()
          ? ThreadFlag.INTERRUPTED
          : ThreadFlag.UNINTERRUPTED;
    }
    try {
      Thread.sleep(duration.toMillis());
      return ThreadFlag.UNINTERRUPTED;
    } catch (InterruptedException e) {
      logger.atInfo().log("interrupted");
      Thread.currentThread().interrupt();
      return ThreadFlag.INTERRUPTED;
    }
  }

  public static ScheduledExecutorService newSingleThreadScheduledExecutor(
      String threadName, Shutdown shutdown) {
    ScheduledExecutorService service =
        Executors.newSingleThreadScheduledExecutor(r -> new Thread(r, threadName));
    shutdown.addCeremony("stop " + threadName, service::shutdownNow);
    return service;
  }

  public static ScheduledExecutorService newDaemonThreadScheduledExecutor(
      String threadName, Shutdown shutdown) {
    ScheduledExecutorService service =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              Thread thread = new Thread(r, threadName);
              thread.setDaemon(true);
              return thread;
            });
    shutdown.addCeremony("stop " + threadName, service::shutdownNow);
    return service;
  }

  public static ScheduledExecutorService newMultiThreadScheduledExecutor(
      String poolName, Shutdown shutdown, int threads) {
    ScheduledExecutorService service =
        Executors.newScheduledThreadPool(
            threads, r -> new Thread(r, poolName + "-" + System.currentTimeMillis()));
    shutdown.addCeremony("stop " + poolName, service::shutdownNow);
    return service;
  }

  public static ExecutorService newSingleThreadExecutor(String threadName, Shutdown shutdown) {
    ExecutorService service = Executors.newSingleThreadExecutor(r -> new Thread(r, threadName));
    shutdown.addCeremony("stop " + threadName, service::shutdownNow);
    return service;
  }

  public static ExecutorService newSingleDaemonExecutor(String threadName, Shutdown shutdown) {
    ExecutorService service =
        Executors.newSingleThreadExecutor(
            r -> {
              Thread thread = new Thread(r, threadName);
              thread.setDaemon(true);
              return thread;
            });
    shutdown.addCeremony("stop " + threadName, service::shutdownNow);
    return service;
  }

  public static boolean isInterruption(Exception e) {
    return Thread.currentThread().isInterrupted()
        || e instanceof InterruptedException
        || e.getCause() instanceof InterruptedException
        || Throwables.getCausalChain(e).stream().anyMatch(t -> t instanceof InterruptedException);
  }
}
