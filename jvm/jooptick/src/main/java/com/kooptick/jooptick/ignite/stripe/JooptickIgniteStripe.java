package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import java.util.Collection;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Launcher for Stripe-related work that for security reasons can't be initiated by the front-end.
 */
@Singleton
public final class JooptickIgniteStripe {
  private final StateMachineLoop<Kooptian> loop;

  @Inject
  JooptickIgniteStripe(StateMachineLoop.Factory loops, StripeStateMachine machine) {
    loop = loops.create("stripe", machine, this::pollUninitializedCustomers);
  }

  private Collection<Kooptian> pollUninitializedCustomers() {
    throw new UnsupportedOperationException("TODO");
  }

  public void start() {
    throw new UnsupportedOperationException("TODO");
  }
}
