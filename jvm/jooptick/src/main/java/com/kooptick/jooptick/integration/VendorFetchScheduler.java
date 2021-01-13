package com.kooptick.jooptick.integration;

import com.google.common.collect.Maps;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentMap;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class VendorFetchScheduler {
  private final ConcurrentMap<HostfullyCredentials, Instant> lastHostfullyFetchByKey =
      Maps.newConcurrentMap();
  private final WallClock clock;

  @Inject
  VendorFetchScheduler(WallClock clock) {
    this.clock = clock;
  }

  public Duration untilNextFetch(HostfullyCredentials credentials) {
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
    Duration theWait = untilNextFetch(credentials);
    return theWait.isNegative() || theWait.isZero();
  }

  public boolean acquirePermissionToFetch(HostfullyCredentials credentials) {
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
