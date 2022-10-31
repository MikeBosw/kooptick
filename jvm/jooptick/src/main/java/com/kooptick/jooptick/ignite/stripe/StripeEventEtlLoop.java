package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.base.Throwables;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.stripe.StripeEtlStatus;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDbBuilder;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.*;
import javax.inject.Inject;

/**
 * ETL service that interprets recently inserted Stripe events and updates the appropriate rows in
 * kooptian_subscription or stripe_checkout_session accordingly.
 */
final class StripeEventEtlLoop {
  private static final FluentLogger logger = forEnclosingClass();
  private final BlockingQueue<StripeEventFromDb> inbound = new LinkedBlockingQueue<>();
  private final ConcurrentMap<UUID, Instant> noticed = Maps.newConcurrentMap();

  private final ExecutorService thread;
  private final ScheduledExecutorService cleanup;
  private final WallClock clock;
  private final RateLimiter alertLimit;
  private final AdminAlertSender alerts;
  private final Ktdb ktdb;

  @Inject
  StripeEventEtlLoop(Shutdown shutdown, WallClock clock, AdminAlertSender alerts, Ktdb ktdb) {
    this.alerts = alerts;
    this.clock = clock;
    this.ktdb = ktdb;
    thread = Threads.newSingleThreadExecutor("stripe-event-etl", shutdown);
    cleanup = Threads.newSingleThreadScheduledExecutor("stripe-event-etl-cleanup", shutdown);
    alertLimit = RateLimiter.create(1d / (double) Duration.ofHours(2).toSeconds());
  }

  public void start() {
    ktdb.getStripeEventsFrom(clock.rightNow().minus(Duration.ofDays(1))).stream()
        .filter(e -> e.etlStatus() == StripeEtlStatus.NOTHING_DONE)
        .forEach(inbound::add);
    thread.submit(this::runEtlLoop);
  }

  private void runEtlLoop() {
    while (!Thread.currentThread().isInterrupted()) {
      StripeEventFromDb event;
      try {
        event = inbound.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      Instant alreadyNoticed = noticed.putIfAbsent(event.id(), clock.rightNow());
      if (alreadyNoticed != null) {
        logger.atInfo().log("ignoring duplicate Stripe event: %s", event);
        return;
      }
      cleanup.schedule(() -> noticed.remove(event.id()), 2, TimeUnit.DAYS);
      logger.atInfo().log("inbound Stripe event: %s", event);
      try {
        handleEvent(event);
        markHandled(event);
      } catch (Exception e) {
        if (Thread.currentThread().isInterrupted()) {
          break;
        }
        markFailure(event, e);
      }
    }
    logger.atInfo().log("exiting stripe-event-etl loop due to shutdown");
  }

  public void addWork(StripeEventFromDb event) {
    if (noticed.size() > 10000) {
      if (alertLimit.tryAcquire()) {
        Alerts.builder()
            .affectingSomeone()
            .about("troubling number of unique incoming Stripe events")
            .saying("we have %s Stripe events currently in memory: ".formatted(noticed.size()))
            .send(alerts);
      }
    }
    if (noticed.containsKey(event.id())) {
      logger.atInfo().log("ignoring duplicate Stripe event: %s", event);
      return;
    }
    inbound.add(event);
  }

  private void handleEvent(StripeEventFromDb event) {
    // HERE is where we must interpret checkout-success events and subscription-update events.
    throw new UnsupportedOperationException("TODO");
  }

  private void markHandled(StripeEventFromDb event) {
    ktdb.updateStripeEvent(StripeEventFromDbBuilder.from(event).withEtlStatus(StripeEtlStatus.OK));
  }

  private void markFailure(StripeEventFromDb event, Exception e) {
    ktdb.updateStripeEvent(
        StripeEventFromDbBuilder.from(event)
            .with()
            .etlStatus(StripeEtlStatus.ERROR)
            .etlComment(
                Optional.of(
                    "message: %s, trace: \n%s"
                        .formatted(e.getMessage(), Throwables.getStackTraceAsString(e))))
            .build());
  }
}
