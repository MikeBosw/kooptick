package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.google.common.util.concurrent.RateLimiter;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeSubscriptionFromPoll;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.Time;
import com.loopathena.scaffold.common.time.WallClock;
import com.stripe.model.Subscription;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.ExecutorService;
import javax.inject.Inject;
import javax.inject.Singleton;

/** Reports to Stripe how many realties a Kooptian has made use of in a given month. */
@Singleton
class StripeQuantityStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();
  private final ConcurrentMap<Kooptian, Instant> lastUpdate = Maps.newConcurrentMap();
  private final ExecutorService httpExecutor;
  private final Ktdb ktdb;
  private final StripeHttpApi stripe;
  private final EventBus bus;
  private final WallClock clock;
  // 1 request every 4 seconds, why not (note: does not scale if the HTTP executor has > 1 thread)
  private final RateLimiter limiter = RateLimiter.create(0.25);

  @Inject
  StripeQuantityStateMachine(
      Shutdown shutdown, Ktdb ktdb, StripeHttpApi stripe, EventBus bus, WallClock clock) {
    httpExecutor = Threads.newSingleThreadExecutor("stripe-usage-reporter", shutdown);
    this.ktdb = ktdb;
    this.stripe = stripe;
    this.bus = bus;
    this.clock = clock;
  }

  @Override
  public void init() {}

  private void reportUsageIfActive(Kooptian kooptian) {
    try {
      reportUsageIfActiveUnsafe(kooptian);
      lastUpdate.put(kooptian, clock.rightNow());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to report usage for %s to Stripe", kooptian);
    }
  }

  private void reportUsageIfActiveUnsafe(Kooptian kooptian) throws InterruptedException {
    Optional<Kubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KubscriptionTier> has = subscription.flatMap(Kubscription::tierActive);
    if (has.isEmpty()) {
      return;
    }
    // This approach does not work with multiple threads - if we had for example five threads, we
    // would potentially incur an *uninterruptable* delay of 16 seconds (instead of <= 4 seconds).
    // All RateLimiter instances need to be replaced with something else that supports interruption.
    limiter.acquire();
    if (Thread.currentThread().isInterrupted()) {
      throw new InterruptedException();
    }
    Optional<Subscription> fromStripe = stripe.getKnownSubscription(kooptian);
    if (fromStripe.isEmpty()) {
      logger.atWarning().log("out of sync: we say %s is subscribed, but Stripe says not", kooptian);
      bus.post(StripeSubscriptionFromPoll.fromStripeObject(kooptian, fromStripe));
      return;
    }
    Instant start = Instant.ofEpochSecond(fromStripe.get().getCurrentPeriodStart());
    Instant end = Instant.ofEpochSecond(fromStripe.get().getCurrentPeriodEnd());
    var realties = ktdb.of(kooptian).getRealtiesActiveBetween(start, end);
    stripe.setSubscriptionUsage(subscription.get(), realties.size());
  }

  @Override
  public void step(Kooptian kooptian, Runnable onNeedsFurtherAttention) {
    this.lastUpdate.putIfAbsent(kooptian, Instant.MIN);
    Instant lastUpdate = this.lastUpdate.get(kooptian);
    Duration elapsed = Duration.between(lastUpdate, clock.rightNow());
    if (Time.querying(elapsed).isShorterThan(Duration.ofDays(1))) {
      return;
    }
    Optional<Kubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KubscriptionTier> has = subscription.flatMap(Kubscription::tierActive);
    if (has.isEmpty()) {
      return;
    }
    if (!this.lastUpdate.replace(kooptian, lastUpdate, clock.rightNow())) {
      // an HTTP executor thread beat us to it
      return;
    }
    // this is burst-y and will cause problems given a sufficient number of Kooptians, but
    // not fixing it until we have said problems.
    httpExecutor.submit(() -> reportUsageIfActive(kooptian));
  }

  public ImmutableSet<Kooptian> pollKooptiansNeedingUsageReport() {
    var subscriptions = ktdb.getKooptianSubscriptions();
    return subscriptions.entrySet().stream()
        .filter((e) -> e.getValue().isPresent())
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }
}
