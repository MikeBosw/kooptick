package com.kooptick.jooptick.notify.admin;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class AdminNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Env env;
  private final WallClock clock;
  private final ConcurrentMap<NotificationKey, Instant> alertTsByTopic;
  private final ConcurrentMap<NotificationKey, Instant> logTsByTopic;

  @Inject
  AdminNotifier(Env env, WallClock clock) {
    this.env = env;
    this.clock = clock;
    alertTsByTopic = Maps.newConcurrentMap();
    logTsByTopic = Maps.newConcurrentMap();
  }

  public void tell(NotificationKey key, String detail, Object... forLogging) {
    Instant oneMinuteAgo = clock.rightNow().minus(Duration.of(1, ChronoUnit.MINUTES));
    if (logTsByTopic.get(key).isBefore(oneMinuteAgo)) {
      logger.atSevere().log(
          "tell admin: %s, detail: %s, debug info: %s", key, detail, Arrays.toString(forLogging));
      logTsByTopic.put(key, clock.rightNow());
    }
    Instant fifteenMinutesAgo = clock.rightNow().minus(Duration.of(15, ChronoUnit.MINUTES));
    if (alertTsByTopic.get(key).isAfter(fifteenMinutesAgo)) {
      return;
    }
    alertTsByTopic.put(key, clock.rightNow());
    if (env != Env.PROD) {
      return;
    }
    logger.atWarning().atMostEvery(10, TimeUnit.MINUTES).log(
        "admin notification has not yet been implemented! (this message will be infrequent)");
  }
}
