package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.ignite.StripeCustomerCreated;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.EnvFlagz;
import com.worthworth.scaffold.common.flags.Flags;
import com.worthworth.scaffold.common.text.Text;
import com.worthworth.scaffold.common.thread.async.StateMachineLoop;
import com.worthworth.scaffold.common.time.WallClock;
import java.io.IOException;
import java.time.Duration;
import java.util.Collection;
import java.util.Map;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Launcher for Stripe-related work that for security reasons can't be initiated by the front-end.
 */
@Singleton
public final class JooptickIgniteStripe {
  private static final FluentLogger logger = forEnclosingClass();
  private final StateMachineLoop<Kooptian> customerLoop;
  private final StateMachineLoop<Kooptian> checkoutLoop;
  private final Ktdb ktdb;
  private final Keychain keychain;
  private final WallClock clock;

  @Inject
  JooptickIgniteStripe(
      StateMachineLoop.Factory loops,
      @SuppressWarnings("TypeMayBeWeakened") StripeCustomerStateMachine customerMachine,
      @SuppressWarnings("TypeMayBeWeakened") StripeCheckoutStateMachine checkoutMachine,
      Ktdb ktdb,
      Keychain keychain,
      EventBus bus,
      WallClock clock) {
    this.ktdb = ktdb;
    this.keychain = keychain;
    this.clock = clock;
    customerLoop =
        loops.create(
            "stripe-customer-creation",
            customerMachine,
            this::pollKooptiansLackingCustomerId,
            Duration.ofSeconds(5));
    checkoutLoop =
        loops.create(
            "stripe-checkout-session",
            checkoutMachine,
            this::pollKooptiansNeedingCheckout,
            Duration.ofSeconds(23));
    bus.register(this);
  }

  private Collection<Kooptian> pollKooptiansLackingCustomerId() {
    return ktdb.getStripeCustomers().entrySet().stream()
        .filter(e -> e.getKey().enabled())
        .filter(e -> e.getValue().isEmpty())
        .filter(e -> Text.isEmail(e.getKey().username()))
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }

  private Collection<Kooptian> pollKooptiansNeedingCheckout() {
    return ktdb.getStripeCheckoutSessions().entrySet().stream()
        .filter(e -> e.getValue().map(c -> c.whenExpired().isBefore(clock.rightNow())).orElse(true))
        .map(Map.Entry::getKey)
        .collect(toImmutableSet());
  }

  // for testing purposes
  public static void main(String[] args) throws IOException {
    Flags.initFlagz(args);
    Injector injector = Modules.injector(EnvFlagz.env(), App.JOOPTICK);
    injector.getInstance(WallClock.class);
    JooptickIgniteStripe ignite;
    try {
      ignite = injector.getInstance(JooptickIgniteStripe.class);
    } catch (Exception e) {
      throw new RuntimeException(e);
    }
    ignite.start();
    System.out.println("started Jooptick ignite, press any key to exit");
    System.in.read();
  }

  public void start() {
    try {
      // once we have a working Stripe account in Production we can remove this
      keychain.getKey(KeyUsage.STRIPE_API);
    } catch (Exception e) {
      logger.atInfo().log("not going to start this component because STRIPE_API_KEY not in env");
      return;
    }
    customerLoop.start();
    checkoutLoop.start();
    logger.atInfo().log("started JooptickIgniteStripe");
  }

  public void onKooptianCreated(Kooptian kooptian) {
    customerLoop.addWork(kooptian);
  }

  @Subscribe
  public void onStripeCustomerCreate(StripeCustomerCreated event) {
    checkoutLoop.addWork(event.kooptian());
  }
}
