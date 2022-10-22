package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableMap;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.subscription.KooptianSubscription;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.WallClock;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
class StripeCheckoutStateMachine implements StateMachine<Kooptian> {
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
    if (!ktdb.getKooptian(ref.id()).enabled()) {
      return;
    }
    if (ktdb.of(ref)
        .getStripeCheckoutSession()
        .filter(s -> s.isStillLiveAsOf(clock.rightNow()))
        .isPresent()) {
      return;
    }
    if (ktdb.of(ref).getSubscription().flatMap(KooptianSubscription::centsLastPaid).isPresent()) {
      // the checkout session is just for creating the subscription.
      // from that point on, the Kooptian can use Stripe's customer portal.
      return;
    }
    stripeCheckout.createSession(ref, onNeedsFurtherAttention);
  }

  Collection<Kooptian> pollKooptiansNeedingCheckoutSession() {
    ImmutableMap<Kooptian, Optional<KooptianSubscription>> subscriptions =
        ktdb.getKooptianSubscriptions();
    return ktdb.getStripeCheckoutSessions().entrySet().stream()
        .filter(e -> e.getValue().filter(c -> c.isStillLiveAsOf(clock.rightNow())).isEmpty())
        .map(Map.Entry::getKey)
        .filter(Kooptian::enabled)
        .filter(k -> k.stripeCustomer().isPresent())
        .filter(k -> subscriptions.get(k).flatMap(KooptianSubscription::centsLastPaid).isEmpty())
        .collect(toImmutableSet());
  }
}
