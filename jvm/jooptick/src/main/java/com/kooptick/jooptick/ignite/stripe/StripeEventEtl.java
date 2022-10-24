package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.cache.Cache;
import com.google.common.cache.CacheBuilder;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import javax.inject.Inject;

/**
 * ETL service that interprets recently inserted Stripe events and updates the appropriate rows in
 * kooptian_subscription or stripe_checkout_session accordingly.
 */
final class StripeEventEtl {
  private static final FluentLogger logger = forEnclosingClass();
  private final BlockingQueue<StripeEventFromDb> inbound = new LinkedBlockingQueue<>();
  private final Cache<UUID, Boolean> handled;

  private final ExecutorService thread;

  @Inject
  StripeEventEtl(Shutdown shutdown) {
    thread = Threads.newSingleThreadExecutor("stripe-event-etl", shutdown);
    handled = CacheBuilder.newBuilder().maximumSize(10000).build();
  }

  public void start() {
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
      logger.atInfo().log("inbound Stripe event: %s", event);
      handled.put(event.id(), true);
    }
    logger.atInfo().log("exiting stripe-event-etl loop due to shutdown");
  }

  public void addWork(StripeEventFromDb event) {
    if (Optional.ofNullable(handled.getIfPresent(event.id())).orElse(false)) {
      logger.atInfo().log("ignoring duplicate Stripe event: %s", event);
      return;
    }
    inbound.add(event);
  }
}
