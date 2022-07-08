package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import java.util.Collection;
import java.util.Map;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Launcher for Stripe-related work that for security reasons can't be initiated by the front-end.
 */
@Singleton
public final class JooptickIgniteStripe {
  private final StateMachineLoop<Kooptian> loop;
  private final Ktdb ktdb;

  @Inject
  JooptickIgniteStripe(StateMachineLoop.Factory loops, StripeStateMachine machine, Ktdb ktdb) {
    this.ktdb = ktdb;
    loop = loops.create("stripe", machine, this::pollUninitializedCustomers);
  }

  private Collection<Kooptian> pollUninitializedCustomers() {
    return ktdb.getStripeCustomers().entrySet().stream()
        .filter(e -> e.getValue().isEmpty())
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }

  public void start() {
    loop.start();
  }
}
