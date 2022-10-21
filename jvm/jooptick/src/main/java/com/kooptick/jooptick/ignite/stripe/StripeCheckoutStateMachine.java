package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachine;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
class StripeCheckoutStateMachine implements StateMachine<Kooptian> {
  private final Ktdb ktdb;

  @Inject
  StripeCheckoutStateMachine(Ktdb ktdb) {
    this.ktdb = ktdb;
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    throw new UnsupportedOperationException("TODO");
  }
}
