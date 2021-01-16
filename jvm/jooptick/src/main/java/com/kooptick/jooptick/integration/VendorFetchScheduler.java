package com.kooptick.jooptick.integration;

import com.google.common.collect.Maps;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class VendorFetchScheduler {
  private final ConcurrentMap<HostfullyCredentials, Instant> lastHostfullyFetchByKey =
      Maps.newConcurrentMap();
  private final WallClock clock;
  private final Ktdb ktdb;
  private final AtomicBoolean started = new AtomicBoolean();

  @Inject
  VendorFetchScheduler(WallClock clock, Ktdb ktdb) {
    this.clock = clock;
    this.ktdb = ktdb;
  }

  public VendorFetchScheduler start() {
    var okToInit = this.started.compareAndSet(false, true);
    if (okToInit) {
      var pastImports = this.ktdb.getImportsTerminatedBefore(clock.rightNow());
      pastImports.forEach(
          i ->
              i.state()
                  .lastVendorFetch()
                  .ifPresent(
                      t1 ->
                          lastHostfullyFetchByKey.compute(
                              i.request().credentialsHostfully().orElseThrow(),
                              (ignored, t2) -> {
                                if (t2 == null || t1.isAfter(t2)) {
                                  return t1;
                                }
                                return t2;
                              })));
    }
    return this;
  }

  public Duration untilNextFetch(HostfullyCredentials credentials) {
    start();
    Instant lastFetch = lastHostfullyFetchByKey.get(credentials);
    if (lastFetch == null) {
      return Duration.ZERO;
    }
    Instant now = clock.rightNow();
    Instant due = getRefreshDue(lastFetch);
    if (now.isAfter(due)) {
      return Duration.ZERO;
    }
    return Duration.between(now, due);
  }

  public boolean hasPermissionToFetch(HostfullyCredentials credentials) {
    start();
    Duration theWait = untilNextFetch(credentials);
    return theWait.isNegative() || theWait.isZero();
  }

  public boolean acquirePermissionToFetch(HostfullyCredentials credentials) {
    start();
    Instant now = clock.rightNow();
    Instant result =
        lastHostfullyFetchByKey.compute(
            credentials,
            (ignored, lastFetch) -> {
              if (lastFetch == null) {
                return now;
              }
              Instant due = getRefreshDue(lastFetch);
              if (now.isAfter(due)) {
                return now;
              }
              return lastFetch;
            });
    return now == result;
  }

  private Instant getRefreshDue(Instant lastFetch) {
    return lastFetch.plus(
        Duration.ofMinutes(SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES.get()));
  }
}
