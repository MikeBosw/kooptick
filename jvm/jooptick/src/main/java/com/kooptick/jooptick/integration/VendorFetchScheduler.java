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

  public boolean getPermissionToFetch(HostfullyCredentials credentials) {
    Instant now = clock.rightNow();
    Instant refreshDueTime =
        now.minus(Duration.ofMinutes(SchedulerFlagz.HOSTFULLY_REFRESH_INTERVAL_MINUTES.get()));
    Instant result =
        lastHostfullyFetchByKey.compute(
            credentials,
            (ignored, lastFetch) -> {
              if (lastFetch == null) {
                return now;
              }
              if (lastFetch.isBefore(refreshDueTime)) {
                return now;
              }
              return lastFetch;
            });
    return now == result;
  }
}
