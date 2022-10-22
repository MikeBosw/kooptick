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

  @Inject
  StripeCheckoutStateMachine(Ktdb ktdb, WallClock clock) {
    this.ktdb = ktdb;
    this.clock = clock;
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {}

  Collection<Kooptian> pollKooptiansNeedingCheckoutSession() {
    ImmutableMap<Kooptian, Optional<KooptianSubscription>> subscriptions =
        ktdb.getKooptianSubscriptions();
    return ktdb.getStripeCheckoutSessions().entrySet().stream()
        .filter(e -> e.getValue().map(c -> c.whenExpired().isBefore(clock.rightNow())).orElse(true))
        .map(Map.Entry::getKey)
        .filter(Kooptian::enabled)
        .filter(k -> k.stripeCustomer().isPresent())
        .filter(
            k ->
                subscriptions
                    .get(k)
                    .map(
                        s -> {
                          boolean inGoodStanding = s.whenPaymentDue().isAfter(clock.rightNow());
                          return !inGoodStanding && !s.cancelledByKooptian();
                        })
                    .orElse(true))
        .collect(toImmutableSet());
  }
}
