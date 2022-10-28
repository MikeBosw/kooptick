package com.kooptick.jooptick.alert;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.google.gson.JsonPrimitive;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.alert.EventBuilder;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.BlockingDeque;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class AdminAlertSender
    implements com.loopathena.scaffold.common.alert.admin.AdminAlertSender<Kooptian> {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;
  private final WallClock clock;
  private final RateLimiter limit;
  private final AtomicReference<Kooptian> admin;
  private final BlockingDeque<Alert<Kooptian>> alerts;
  private final ExecutorService executor;
  private final App app;

  @Inject
  public AdminAlertSender(Ktdb ktdb, WallClock clock, Shutdown shutdown, App app) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.app = app;
    limit = RateLimiter.create(1);
    admin = new AtomicReference<>();
    alerts = new LinkedBlockingDeque<>(1000);
    executor = Threads.newSingleThreadExecutor("AdminAlertSender db worker", shutdown);
  }

  public void init() {
    boolean first = admin.compareAndSet(null, ktdb.findKooptian("mb@kooptick.com").orElseThrow());
    if (!first) {
      return;
    }
    executor.submit(this::runAlertLoop);
  }

  private void runAlertLoop() {
    checkState(admin.get() != null, "must call init first");
    logger.atInfo().log("alert loop starting");
    int backoff = 0;
    while (!Thread.currentThread().isInterrupted()) {
      Alert<Kooptian> alert;
      try {
        limit.acquire(1 + backoff);
        alert = alerts.takeLast();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      try {
        Event event =
            EventBuilder.builder()
                .id(UUID.randomUUID())
                .topic(alert.key().value())
                .detail(Json.toImmutable(new JsonPrimitive(alert.detail())))
                .severity(Event.Severity.ERROR)
                .whenObserved(clock.rightNow())
                .whenPersisted(Optional.empty())
                .whenReported(Optional.empty())
                .service(app)
                .build();
        if (alert.victim().isPresent()) {
          ktdb.of(alert.victim().get()).upsertEvent(event);
        } else {
          ktdb.upsertEvent(event);
        }
        backoff = backoff / 2;
      } catch (Exception e) {
        logger.atSevere().withCause(e).log("could not write alert to database: %s", alert);
        alerts.addLast(alert);
        backoff = Math.max(1, backoff * 2);
      }
    }
    logger.atInfo().log("alert loop exiting due to shutdown");
  }

  @Override
  public void send(Alert<Kooptian> alert) {
    boolean enqueued = alerts.offerFirst(alert);
    if (enqueued) {
      logger.atSevere().log("enqueued alert: %s", alert);
    } else {
      logger.atSevere().log("failed to enqueue alert because alert queue is full: %s", alert);
    }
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
