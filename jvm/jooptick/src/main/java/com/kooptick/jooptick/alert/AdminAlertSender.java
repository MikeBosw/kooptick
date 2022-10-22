package com.kooptick.jooptick.alert;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.alert.KooptianEvent;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class AdminAlertSender
    implements com.loopathena.scaffold.common.alert.admin.AdminAlertSender<Kooptian> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;
  private final WallClock clock;
  private final RateLimit limit;
  private final AtomicReference<Kooptian> admin;

  @Inject
  public AdminAlertSender(Ktdb ktdb, WallClock clock, RateLimit.Factory limits) {
    this.ktdb = ktdb;
    this.clock = clock;
    limit = limits.create(Duration.ofMinutes(1), 60);
    admin = new AtomicReference<>();
  }

  public void init() {
    admin.compareAndSet(null, ktdb.findKooptian("mb@kooptick.com").orElseThrow());
  }

  @Override
  public void send(Alert<Kooptian> alert) {
    checkState(admin.get() != null, "must call init first");
    if (!limit.acquirePermission()) {
      logger.atSevere().atMostEvery(10, TimeUnit.SECONDS).log(
          "alerts are being spammed; not sending this one: %s", alert);
      return;
    }
    // This is a hack, but in the system as-is we don't yet use the system_event table, only the
    // kooptian_event table, meaning we only support alerts going out that have a Kooptian
    // associated with the alert. Associate the admin with the alert.
    ktdb.of(alert.victim().orElse(admin.get()))
        .upsertKooptianEvent(
            new KooptianEvent(
                UUID.randomUUID(),
                alert.key().value(),
                Json.toImmutable(new JsonPrimitive(alert.detail())),
                KooptianEvent.Severity.ERROR,
                clock.rightNow(),
                Optional.empty(),
                Optional.empty()));
  }

  public static void main(String[] args) {
    AdminAlertSender alerter =
        Modules.injector(Env.DEV, App.CLI_TOOL).getInstance(AdminAlertSender.class);

    alerter.init();

    Alerts.builder()
        .affectingSomeone()
        .about(AlertKey.of("something"))
        .saying("o no")
        .send(alerter);
  }
}
