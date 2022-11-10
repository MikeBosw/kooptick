package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableSet;
import com.google.common.eventbus.EventBus;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeSubscriptionFromPoll;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.stripe.model.Subscription;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Right when Jooptick starts, loads the latest subscription state for all active Kooptians and
 * communicates that state via the {@link EventBus}. I don't love the {@link EventBus} because it
 * adds a layer of indirection between cause and consequence, but it would've been too weird to let
 * the {@link StripeStateImpStateMachine} talk directly to {@link StripeEventEtlLoop}.
 */
@Singleton
class StripeStateImpStateMachine implements StateMachine<Kooptian> {
  private final ExecutorService httpExecutor;
  private final Ktdb ktdb;
  private final StripeHttpApi stripe;
  private final EventBus bus;

  @Inject
  StripeStateImpStateMachine(Shutdown shutdown, Ktdb ktdb, StripeHttpApi stripe, EventBus bus) {
    httpExecutor = Threads.newSingleThreadExecutor("sync-state-with-stripe", shutdown);
    this.ktdb = ktdb;
    this.stripe = stripe;
    this.bus = bus;
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    Optional<Kubscription> subscription = ktdb.of(ref).getSubscription();
    if (subscription.isEmpty()) {
      return;
    }
    httpExecutor.submit(() -> syncSubscription(subscription.get()));
  }

  private void syncSubscription(Kubscription kubscription) {
    Optional<Subscription> subscription = stripe.getKnownSubscription(kubscription.kooptian());
    bus.post(StripeSubscriptionFromPoll.fromStripeObject(kubscription.kooptian(), subscription));
  }

  public ImmutableSet<Kooptian> pollKooptiansNeedingStateImp() {
    return ktdb.getKooptiansEnabled().stream()
        .filter(k -> k.stripeCustomer().isPresent())
        .collect(toImmutableSet());
  }
}
