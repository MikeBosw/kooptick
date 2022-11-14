package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.alert.admin.AdminAlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.text.Text;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.async.PollingRecipe;
import com.loopathena.scaffold.common.thread.async.StateMachine;
import com.loopathena.scaffold.common.time.WallClock;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Duration;
import java.time.Instant;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

/** Ensures that every active Kooptian has a corresponding Customer entity in Stripe. */
@Singleton
class StripeCustomerStateMachine implements StateMachine<Kooptian> {
  private static final FluentLogger logger = forEnclosingClass();

  private final Ktdb ktdb;
  private final WallClock clock;
  private final Map<Kooptian, StripeState> stateByKooptian;
  private final ExecutorService stripeHttpExecutor;
  private final StripeHttpApi stripe;
  private final AdminAlertSender<Kooptian> alerts;

  @Inject
  StripeCustomerStateMachine(
      Ktdb ktdb,
      WallClock clock,
      StripeHttpApi stripe,
      AdminAlertSender<Kooptian> alerts,
      Shutdown shutdown) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.stripe = stripe;
    this.alerts = alerts;
    stateByKooptian = Maps.newHashMap();
    stripeHttpExecutor = Threads.newSingleThreadExecutor("stripe-http", shutdown);
  }

  Collection<Kooptian> pollKooptiansLackingCustomerId() {
    ImmutableSet<Kooptian> work =
        ktdb.getKooptians().stream()
            .filter(Kooptian::enabled)
            .filter(k -> Text.isEmail(k.username()))
            .filter(k -> k.stripeCustomer().isEmpty())
            .collect(toImmutableSet());
    if (work.isEmpty()) {
      logger.atInfo().atMostEvery(5, TimeUnit.MINUTES).log("no work to be done right now");
    }
    return work;
  }

  @Override
  public void init() {}

  @Override
  public void step(Kooptian ref, Runnable onNeedsFurtherAttention) {
    StripeState state =
        stateByKooptian.computeIfAbsent(ref, k -> StripeStateBuilder.builder().kooptian(k).build());
    if (!Text.isEmail(ref.username())) {
      // imagining a hacker somehow injects an invalid email
      return;
    }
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
      // we do a call to getKooptian here to ensure we have the latest state
      Optional<StripeCustomer> inDb = ktdb.getKooptian(ref.id()).stripeCustomer();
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
    stateByKooptian.computeIfPresent(
        ref,
        (k, v) ->
            v.withLastCreationAttempt(Optional.of(clock.rightNow()))
                .withCreationAttempts(v.creationAttempts() + 1));
    logger.atInfo().log(
        "about to ensure Stripe customer exists for %s, last attempt was %s, state = %s",
        ref,
        state
            .lastCreationAttempt()
            .map(a -> "%s ago".formatted(Duration.between(a, clock.rightNow())))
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
                  .severity(Alert.Severity.ERROR)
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
          } catch (Exception e) {
            logger.atSevere().withCause(e).log("somehow failed to set stripe customer for %s", ref);
          } finally {
            // state machine will now update itself
            onNeedsFurtherAttention.run();
          }
        });
  }

  @Override
  public PollingRecipe<Kooptian> polling() {
    return recipe(this::pollKooptiansLackingCustomerId, Duration.ofSeconds(5));
  }

  @RecordBuilder
  public record StripeState(
      Kooptian kooptian,
      Optional<StripeCustomer> customer,
      int creationAttempts,
      Optional<Instant> lastCreationAttempt)
      implements StripeStateBuilder.With {}
}
