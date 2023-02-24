package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeSignUp;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ignite.stripe.http.TrialOrNot;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.Backoffs;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.model.Subscription;
import java.time.Instant;
import java.util.concurrent.*;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Creator of Stripe checkout sessions that ensures only one Stripe communication per Kooptian is
 * underway at a given time.
 */
@Singleton
final class StripeCheckout {
  private static final FluentLogger logger = forEnclosingClass();

  private final BlockingQueue<Request> requests = new LinkedBlockingQueue<>(100);
  private final ConcurrentMap<Kooptian, CompletionCallback> underway = Maps.newConcurrentMap();
  private final ExecutorService workers = Executors.newFixedThreadPool(5);
  private final ExecutorService manager;
  private final StripeHttpApi stripe;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final Backoff backoff;

  @Inject
  StripeCheckout(
      Shutdown shutdown, Backoffs backoffs, StripeHttpApi stripe, Ktdb ktdb, WallClock clock) {
    manager = Threads.newSingleThreadExecutor("stripe-checkout-overlord", shutdown);
    backoff = backoffs.quadratic(logger);
    this.stripe = stripe;
    this.ktdb = ktdb;
    this.clock = clock;
    shutdown.addCeremony("stop stripe-checkout-workers loop", workers::shutdownNow);
  }

  public void init() {
    manager.submit(this::runManagerLoop);
  }

  private void runManagerLoop() {
    while (!Thread.currentThread().isInterrupted()) {
      Request request;
      try {
        request = requests.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        break;
      }
      if (underway.containsKey(request.kooptian)) {
        // this is purely a performance optimization. no need to submit work already underway.
        continue;
      }
      workers.submit(() -> createSessionIfNotAlreadyBegun(request));
    }
    logger.atInfo().log("stripe checkout manager loop exiting due to shutdown");
  }

  private void createSessionIfNotAlreadyBegun(Request request) {
    CompletionCallback extant = underway.putIfAbsent(request.kooptian, request.onComplete::run);
    if (extant != null) {
      return;
    }
    // ok to ignore interruption here because we do nothing time-consuming directly after and the
    // thread pool handles it
    backoff
        .ifFailsDoLog("error creating checkout session for %s", request.kooptian)
        .returningInterrupt()
        .awaitAndTry(() -> createSession(request.kooptian, request.tier));
    underway.remove(request.kooptian);
    try {
      request.onComplete().run();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error running on-complete callback for %s", request);
    }
  }

  private void createSession(Kooptian kooptian, KubscriptionTier tier) {
    int realties = ktdb.of(kooptian).getRealtiesActiveBetween(clock.rightNow(), Instant.MAX).size();
    ImmutableList<Subscription> subscriptions = stripe.getKnownSubscriptions(kooptian);
    TrialOrNot trialOrNot =
        subscriptions.size() == 0 ? TrialOrNot.WITH_TRIAL : TrialOrNot.SANS_TRIAL;
    StripeSignUp session = stripe.createCheckout(kooptian, tier, realties, trialOrNot);
    ktdb.of(kooptian).upsertCheckoutSession(session);
    logger.atInfo().log("made Stripe checkout session for %s at %s: %s", kooptian, tier, session);
  }

  /** Asynchronously creates a Checkout session, saving the details to the db. */
  void createSession(Kooptian kooptian, KubscriptionTier tier, Runnable onComplete) {
    logger.atInfo().log("will create checkout session at tier %s for %s", tier, kooptian);
    requests.add(new Request(kooptian, tier, onComplete));
  }

  private interface CompletionCallback {
    void run();
  }

  private record Request(Kooptian kooptian, KubscriptionTier tier, Runnable onComplete) {}
}
