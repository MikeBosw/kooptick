package com.kooptick.jooptick.ignite.stripe;

import com.google.common.collect.Maps;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.thread.async.StateMachine;
import com.worthworth.scaffold.common.time.WallClock;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.util.Map;

public class StripeStateMachine implements StateMachine<Kooptian> {

  private final Ktdb ktdb;
  private final WallClock clock;
  private final Map<Kooptian, StripeState> stateByKooptian;

  public StripeStateMachine(Ktdb ktdb, WallClock clock) {
    this.ktdb = ktdb;
    this.clock = clock;
    stateByKooptian = Maps.newHashMap();
  }

  @Override
  public void init() {
    throw new UnsupportedOperationException("TODO");
  }

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    throw new UnsupportedOperationException("TODO");
  }

  @RecordBuilder
  public record StripeState(Kooptian kooptian, StripeCustomer customer, int creationAttempts)
      implements StripeStateBuilder.With {}
}
