package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.alert.entity.AlertSender;
import com.worthworth.scaffold.common.thread.Threads;
import com.worthworth.scaffold.common.thread.async.StateMachine;
import com.worthworth.scaffold.common.time.WallClock;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public class StripeStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();

  private final Ktdb ktdb;
  private final WallClock clock;
  private final Map<Kooptian, StripeState> stateByKooptian;
  private final ExecutorService stripeHttpExecutor;
  private final StripeHttp stripe;
  private final AlertSender<Kooptian> alerts;

  @Inject
  StripeStateMachine(Ktdb ktdb, WallClock clock, StripeHttp stripe, AlertSender<Kooptian> alerts) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.stripe = stripe;
    this.alerts = alerts;
    stateByKooptian = Maps.newHashMap();
    stripeHttpExecutor = Threads.newSingleThreadExecutor("stripe-http");
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    StripeState state =
        stateByKooptian.computeIfAbsent(ref, k -> StripeStateBuilder.builder().kooptian(k).build());
    if (state.customer().isPresent()) {
      return;
    }
    if (state
        .lastCreationAttempt()
        .orElse(Instant.MIN)
        .isAfter(clock.rightNow().minusSeconds(15))) {
      return;
    }
    {
      Optional<StripeCustomer> inDb = ktdb.of(ref).getStripeCustomer();
      if (inDb.isPresent()) {
        stateByKooptian.computeIfPresent(ref, (k, v) -> v.withCustomer(inDb));
        return;
      }
    }
    if (state.lastCreationAttempt().isPresent()) {
      logger.atWarning().log(
          """
previously attempted to create Stripe customer for %s at %s, \
but did not apparently succeed; will retry""",
          ref, state.lastCreationAttempt().get());
    }
    logger.atInfo().log(
        "about to create Stripe customer for %s, last attempt was %s ago, state = %s",
        ref,
        state
            .lastCreationAttempt()
            .map(a -> Duration.between(a, clock.rightNow()).toString())
            .orElse("never"),
        state);
    stripeHttpExecutor.submit(
        () -> {
          try {
            StripeCustomer customer;
            try {
              customer = stripe.createCustomerIfAbsent(ref);
            } catch (Exception e) {
              logger.atSevere().withCause(e).log("failed to create customer due to Stripe failure");
              return;
            }
            StripeCustomer stored = ktdb.of(ref).setStripeCustomerIfAbsent(customer);
            if (!stored.equals(customer)) {
              Alerts.builder()
                  .affecting(ref)
                  .about(StripeAlerts.DUPLICATE_STRIPE_CUSTOMERS)
                  .saying("multiple customers created in Stripe for this Kooptian")
                  .withDebugInfo(
                      """
                              in db: %s ; duplicate: %s
                              """
                          .formatted(stored, customer))
                  .send(alerts);
            }
          } finally {
            // state machine will now update itself
            onNeedsFurtherAttention.run();
          }
        });
  }

  @RecordBuilder
  public record StripeState(
      Kooptian kooptian,
      Optional<StripeCustomer> customer,
      int creationAttempts,
      Optional<Instant> lastCreationAttempt)
      implements StripeStateBuilder.With {}
}
