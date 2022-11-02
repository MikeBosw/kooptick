package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.subscription.KooptianSubscription;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

/** Ensures that a Checkout session exists in Stripe for Kooptians that need to set up payment. */
@Singleton
class StripeCheckoutStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();

  private final Ktdb ktdb;
  private final WallClock clock;
  private final StripeCheckout stripeCheckout;

  @Inject
  StripeCheckoutStateMachine(Ktdb ktdb, WallClock clock, StripeCheckout stripeCheckout) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.stripeCheckout = stripeCheckout;
  }

  @Override
  public void init() {
    this.stripeCheckout.init();
  }

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    Kooptian kooptian = ktdb.getKooptian(ref.id());
    if (!kooptian.enabled() || kooptian.stripeCustomer().isEmpty()) {
      return;
    }
    if (ktdb.of(ref)
        .getStripeCheckoutSession()
        .filter(s -> s.isStillLiveAsOf(clock.rightNow()))
        .isPresent()) {
      return;
    }
    Optional<KooptianSubscription> subscriptionOrNot = ktdb.of(ref).getSubscription();
    if (subscriptionOrNot.isEmpty()) {
      // this will be created by the front-end when the Kooptian selects a tier
      return;
    }
    KooptianSubscription subscription = subscriptionOrNot.get();
    if (subscription.tierLastActivated().isPresent()) {
      // The checkout session is just for creating the subscription. Upgrades, we handle ourselves.
      // We can't use Stripe's customer portal to manage upgrades because the portal doesn't support
      // usage-based bills, per the docs. But surely we can use it to update payment info. (Right!?)
      return;
    }
    stripeCheckout.createSession(ref, subscription.tierPreferred(), onNeedsFurtherAttention);
  }

  /**
   * Returns Kooptians in need of a new checkout session.
   *
   * <p>This is the batch-level equivalent of {@link #step}.
   */
  Collection<Kooptian> pollKooptiansNeedingCheckoutSession() {
    ImmutableMap<Kooptian, Optional<KooptianSubscription>> subscriptions =
        ktdb.getKooptianSubscriptions();
    ImmutableSet<Kooptian> work =
        ktdb.getStripeCheckoutSessions().entrySet().stream()
            .filter(e -> e.getValue().filter(c -> c.isStillLiveAsOf(clock.rightNow())).isEmpty())
            .map(Map.Entry::getKey)
            .filter(Kooptian::enabled)
            .filter(k -> k.stripeCustomer().isPresent())
            .filter(
                k ->
                    // subscription will be created by the front-end when the Kooptian selects a
                    // tier
                    subscriptions.get(k).isPresent()
                        && subscriptions
                            .get(k)
                            .flatMap(KooptianSubscription::tierLastActivated)
                            .isEmpty())
            .collect(toImmutableSet());
    if (work.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no work to be done right now");
    }
    return work;
  }
}
