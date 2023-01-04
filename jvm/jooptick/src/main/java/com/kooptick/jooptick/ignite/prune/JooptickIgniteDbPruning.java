package com.kooptick.jooptick.ignite.prune;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.Prune;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import java.time.Duration;
import java.util.Optional;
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
    limit = limits.create(Duration.ofSeconds(1), 3);
    this.ktdb = ktdb;
  }

  public void start() {
    logger.atInfo().log("starting db prune loop");
    work.scheduleWithFixedDelay(this::prune, 0, 30, TimeUnit.SECONDS);
  }

  private interface PruneCmd {
    /**
     * Prunes some number of rows and returns the total number of rows that need or needed to be
     * deleted this session. If {@code total} is specified, returns that.
     */
    long pruneAndReturnTotal(Optional<Long> total);
  }

  private void prune() {
    // the bookings table references both the leads and orders table
    // the orders table references the leads table
    // so, bookings, then orders, then leads.
    ImmutableList<PruneCmd> prunes =
        ImmutableList.of(this::pruneBookings, this::pruneOrders, this::pruneLeads);
    try {
      for (PruneCmd pruner : prunes) {
        Long total = null;
        while (!Thread.currentThread().isInterrupted()) {
          limit.acquireThrowing();
          total = pruner.pruneAndReturnTotal(Optional.ofNullable(total));
          if (total == 0) {
            break;
          }
        }
      }
    } catch (Exception e) {
      if (Threads.isInterruption(e)) {
        Thread.currentThread().interrupt();
        return;
      }
      logger.atSevere().withCause(e).log("cannot prune db of extraneous data");
    }
  }

  private long pruneBookings(Optional<Long> sessionTotal) {
    Prune p = ktdb.pruner().pruneBookings(1000);
    long total = sessionTotal.orElse(p.total());
    if (p.pruned() > 0) {
      logger
          .atInfo()
          .per(PruneLogKey.IN_PROGRESS)
          .atMostEvery(1, TimeUnit.SECONDS)
          .log("pruned %s/%s stale booking versions", total - p.remaining(), total);
    } else {
      logger.atInfo().atMostEvery(45, TimeUnit.MINUTES).log("no stale bookings to be pruned");
    }
    return total;
  }

  private long pruneLeads(Optional<Long> sessionTotal) {
    Prune p = ktdb.pruner().pruneHostfullyBookingLeads(100);
    long total = sessionTotal.orElse(p.total());
    if (p.pruned() > 0) {
      logger
          .atInfo()
          .per(PruneLogKey.IN_PROGRESS)
          .atMostEvery(1, TimeUnit.SECONDS)
          .log("pruned %s/%s stale Hostfully leads", total - p.remaining(), total);
    } else {
      logger.atInfo().atMostEvery(45, TimeUnit.MINUTES).log(
          "no stale Hostfully leads to be pruned");
    }
    return total;
  }

  private long pruneOrders(Optional<Long> sessionTotal) {
    Prune p = ktdb.pruner().pruneHostfullyBookingOrders(100);
    long total = sessionTotal.orElse(p.total());
    if (p.pruned() > 0) {
      logger
          .atInfo()
          .per(PruneLogKey.IN_PROGRESS)
          .atMostEvery(1, TimeUnit.SECONDS)
          .log("pruned %s/%s stale Hostfully orders", total - p.remaining(), total);
    } else {
      logger.atInfo().atMostEvery(45, TimeUnit.MINUTES).log(
          "no stale Hostfully orders to be pruned");
    }
    return total;
  }

  private enum PruneLogKey {
    IN_PROGRESS
  }

  public static void main(String[] args) {
    JooptickIgniteDbPruning pruning =
        Modules.injector(Env.DEV, App.CLI_TOOL).getInstance(JooptickIgniteDbPruning.class);
    pruning.prune();
  }
}
