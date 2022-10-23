package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.ignite.StripeCustomerCreated;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.thread.async.StateMachineLoop;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.time.Duration;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Launcher for Stripe-related work that for security reasons can't be initiated by the front-end.
 */
@Singleton
public final class JooptickIgniteStripe {
  private static final FluentLogger logger = forEnclosingClass();
  private final Keychain keychain;
  private final StateMachineLoop<Kooptian> customerLoop;
  private final StateMachineLoop<Kooptian> checkoutLoop;
  private final StripeEventEtl eventEtl;

  @Inject
  JooptickIgniteStripe(
      Keychain keychain,
      EventBus bus,
      StateMachineLoop.Factory loops,
      StripeCustomerStateMachine customerMachine,
      StripeCheckoutStateMachine checkoutMachine,
      StripeEventEtl eventEtl) {
    this.keychain = keychain;
    this.eventEtl = eventEtl;
    customerLoop =
        loops.create(
            "stripe-customer-creation",
            customerMachine,
            customerMachine::pollKooptiansLackingCustomerId,
            Duration.ofSeconds(5));
    checkoutLoop =
        loops.create(
            "stripe-checkout-session",
            checkoutMachine,
            checkoutMachine::pollKooptiansNeedingCheckoutSession,
            Duration.ofSeconds(23));
    bus.register(this);
  }

  // for testing purposes
  public static void main(String[] args) throws IOException {
    Flags.initFlagz(args);
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.JOOPTICK);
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
    eventEtl.start();
    logger.atInfo().log("started JooptickIgniteStripe");
  }

  public void onKooptianCreated(Kooptian kooptian) {
    customerLoop.addWork(kooptian);
  }

  @Subscribe
  public void onStripeCustomerCreate(StripeCustomerCreated event) {
    checkoutLoop.addWork(event.kooptian());
  }

  public void onWebhookEvent(StripeEventFromDb event) {
    eventEtl.addWork(event);
  }
}
