package com.kooptick.jooptick.ignite.prune;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.Prune;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import java.time.Duration;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteDbPruning {
  private static final FluentLogger logger = forEnclosingClass();
  private final ScheduledExecutorService work;
  private final RateLimit limit;
  private final Ktdb ktdb;

  @Inject
  JooptickIgniteDbPruning(Shutdown shutdown, RateLimits limits, Ktdb ktdb) {
    work = Threads.newDaemonThreadScheduledExecutor("db prune", shutdown);
    limit = limits.create(Duration.ofSeconds(1), 1);
    this.ktdb = ktdb;
  }

  public void start() {
    logger.atInfo().log("starting db prune loop");
    work.scheduleWithFixedDelay(this::prune, 0, 30, TimeUnit.SECONDS);
  }

  private void prune() {
    try {
      while (!Thread.currentThread().isInterrupted()) {
        if (limit.acquireReturningFlag().wasInterrupted()) {
          break;
        }
        Prune prune = ktdb.pruner().pruneBookings(1000);
        int pruned = prune.pruned();
        long remaining = prune.remaining();
        if (pruned >= 0) {
          logger.atInfo().log("pruned %s/%s stale booking versions", pruned, remaining);
        } else {
          logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log("no stale bookings to be pruned");
        }
        if (remaining == 0) {
          break;
        }
      }
    } catch (Exception e) {
      if (e.getCause() instanceof InterruptedException) {
        Thread.currentThread().interrupt();
        return;
      }
      logger.atSevere().withCause(e).log("cannot prune db of extraneous data");
    }
  }
}
