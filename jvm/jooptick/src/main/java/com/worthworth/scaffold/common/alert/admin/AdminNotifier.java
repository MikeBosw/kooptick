package com.worthworth.scaffold.common.alert.admin;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.alert.admin.entity.AdminAlertSender;
import com.worthworth.scaffold.common.alert.admin.entity.Alert;
import com.worthworth.scaffold.common.alert.admin.entity.AlertKey;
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
public final class AdminNotifier implements AdminAlertSender {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Env env;
  private final WallClock clock;
  private final ConcurrentMap<AlertKey, Instant> alertTsByTopic;
  private final ConcurrentMap<AlertKey, Instant> logTsByTopic;

  @Inject
  AdminNotifier(Env env, WallClock clock) {
    this.env = env;
    this.clock = clock;
    alertTsByTopic = Maps.newConcurrentMap();
    logTsByTopic = Maps.newConcurrentMap();
  }

  public void send(Alert alert) {
    send(alert.key(), alert.detail(), alert.forLogging());
  }

  public void send(AlertKey key, String detail, Object... forLogging) {
    Instant oneMinuteAgo = clock.rightNow().minus(Duration.of(1, ChronoUnit.MINUTES));
    if (logTsByTopic.getOrDefault(key, Instant.MIN).isBefore(oneMinuteAgo)) {
      logger.atSevere().log(
          "tell admin: %s, detail: %s, debug info: %s", key, detail, Arrays.toString(forLogging));
      logTsByTopic.put(key, clock.rightNow());
    }
    Instant fifteenMinutesAgo = clock.rightNow().minus(Duration.of(15, ChronoUnit.MINUTES));
    if (alertTsByTopic.getOrDefault(key, Instant.MIN).isAfter(fifteenMinutesAgo)) {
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
