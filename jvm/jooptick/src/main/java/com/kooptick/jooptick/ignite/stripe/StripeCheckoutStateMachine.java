package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.worthworth.scaffold.common.thread.async.StateMachine;

public class StripeCheckoutStateMachine
    implements StateMachine<StripeCheckoutStateMachine.CheckoutWorkRef> {
  @Override
  public void init() {
    throw new UnsupportedOperationException("TODO");
  }

  @Override
  public void step(CheckoutWorkRef ref, Runnable onNeedsFurtherAttention) {
    throw new UnsupportedOperationException("TODO");
  }

  public record CheckoutWorkRef(Kooptian kooptian, StripeCustomer customer) {}
}
