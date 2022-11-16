package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeSubscriptionFromPoll;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.PollingRecipe;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.stripe.model.Subscription;
import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Right when Jooptick starts, loads the latest subscription state for all active Kooptians and
 * communicates that state directly to the {@link StripeEventEtlLoop}.
 */
@Singleton
class StripeSubscriptionImportingStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();
  private final ExecutorService httpExecutor;
  private final Ktdb ktdb;
  private final StripeHttpApi stripe;
  private final StripeEventEtlLoop etl;

  @Inject
  StripeSubscriptionImportingStateMachine(
      Shutdown shutdown, Ktdb ktdb, StripeHttpApi stripe, StripeEventEtlLoop etl) {
    httpExecutor = Threads.newSingleThreadExecutor("sync-state-with-stripe", shutdown);
    this.ktdb = ktdb;
    this.stripe = stripe;
    this.etl = etl;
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

  @Override
  public PollingRecipe<Kooptian> polling() {
    return recipe(this::pollKooptiansNeedingStateImp, Duration.ofHours(1));
  }

  private void syncSubscription(Kubscription kubscription) {
    Kooptian kooptian = kubscription.kooptian();
    Optional<Subscription> subscription = stripe.getKnownSubscription(kooptian);
    etl.onSubscriptionStateChange(StripeSubscriptionFromPoll.from(kooptian, subscription));
  }

  public ImmutableSet<Kooptian> pollKooptiansNeedingStateImp() {
    return ktdb.getKooptiansEnabled().stream()
        .filter(k -> k.stripeCustomer().isPresent())
        .collect(toImmutableSet());
  }
}
