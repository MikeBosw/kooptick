package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeSubscriptionFromPoll;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.PollingRecipe;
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
class StripeUsageTattlerStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();
  private final ConcurrentMap<Kooptian, Instant> lastUpdate = Maps.newConcurrentMap();
  private final RateLimit limit;
  private final ExecutorService httpExecutor;
  private final Ktdb ktdb;
  private final StripeHttpApi stripe;
  private final WallClock clock;
  private final StripeEventEtlLoop etl;

  @Inject
  StripeUsageTattlerStateMachine(
      RateLimits limits,
      Shutdown shutdown,
      Ktdb ktdb,
      StripeHttpApi stripe,
      WallClock clock,
      StripeEventEtlLoop etl) {
    limit = limits.create(Duration.ofSeconds(1), 1);
    httpExecutor = Threads.newSingleThreadExecutor("stripe-usage-reporter", shutdown);
    this.ktdb = ktdb;
    this.stripe = stripe;
    this.clock = clock;
    this.etl = etl;
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian kooptian, Runnable onNeedsFurtherAttention) {
    this.lastUpdate.putIfAbsent(kooptian, Instant.MIN);
    Optional<Kubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KubscriptionTier> has = subscription.flatMap(Kubscription::tierActive);
    if (has.isEmpty()) {
      return;
    }
    Instant lastUpdate = this.lastUpdate.get(kooptian);
    Duration elapsed = Duration.between(lastUpdate, clock.rightNow());
    if (Time.is(elapsed).shorterThan(Duration.ofDays(1))) {
      return;
    }
    if (!this.lastUpdate.replace(kooptian, lastUpdate, clock.rightNow())) {
      // an HTTP executor thread beat us to it
      return;
    }
    // this is burst-y and will cause problems given a sufficient number of Kooptians, but
    // not fixing it until we have said problems.
    httpExecutor.submit(() -> sendUsageToStripeIfSubscriptionActive(kooptian));
  }

  @Override
  public PollingRecipe<Kooptian> polling() {
    return recipe(this::pollKooptiansNeedingUsageTattle, Duration.ofHours(12));
  }

  private void sendUsageToStripeIfSubscriptionActive(Kooptian kooptian) {
    try {
      sendUsageToStripeIfSubscriptionActiveUnsafe(kooptian);
      lastUpdate.put(kooptian, clock.rightNow());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to report usage for %s to Stripe", kooptian);
    }
  }

  private void sendUsageToStripeIfSubscriptionActiveUnsafe(Kooptian kooptian)
      throws InterruptedException {
    Optional<Kubscription> subscription = ktdb.of(kooptian).getSubscription();
    Optional<KubscriptionTier> has = subscription.flatMap(Kubscription::tierActive);
    if (has.isEmpty()) {
      // no need to report usage if subscription is empty
      return;
    }
    limit.acquireThrowing();
    Optional<Subscription> fromStripe = stripe.getCurrentSubscription(kooptian);
    if (fromStripe.isEmpty()) {
      logger.atWarning().log("out of sync: we say %s is subscribed, but Stripe says not", kooptian);
      // strictly speaking, a change in subscription activeness may not be the business of the
      // StripeQuantityStateMachine, but we can't ignore this news.
      etl.onSubscriptionStateChange(StripeSubscriptionFromPoll.from(kooptian, fromStripe));
      return;
    }
    Instant start = Instant.ofEpochSecond(fromStripe.get().getCurrentPeriodStart());
    Instant end = Instant.ofEpochSecond(fromStripe.get().getCurrentPeriodEnd());
    var realties = ktdb.of(kooptian).getRealtiesActiveBetween(start, end);
    stripe.setSubscriptionUsage(subscription.get(), realties.size());
  }

  public ImmutableSet<Kooptian> pollKooptiansNeedingUsageTattle() {
    var subscriptions = ktdb.getKooptianSubscriptions();
    return subscriptions.entrySet().stream()
        .filter((e) -> e.getValue().isPresent())
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }
}
