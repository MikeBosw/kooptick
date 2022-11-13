package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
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
  private final StateMachineLoop<Kooptian> quantityLoop;
  private final StateMachineLoop<Kooptian> stateImpLoop;
  private final StripeEventEtlLoop eventEtl;
  private final StripeHttpApi stripe;

  @Inject
  JooptickIgniteStripe(
      Keychain keychain,
      StripeEventEtlLoop eventEtl,
      StripeHttpApi stripe,
      StateMachineLoop.Factory loops,
      StripeCustomerStateMachine customerMachine,
      StripeCheckoutStateMachine checkoutMachine,
      StripeUsageTattlerStateMachine quantityMachine,
      StripeSubscriptionImportingStateMachine stateImpMachine) {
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
    quantityLoop =
        loops.create(
            "stripe-quantity-reporting",
            quantityMachine,
            quantityMachine::pollKooptiansNeedingUsageReport,
            Duration.ofHours(12));
    stateImpLoop =
        loops.create(
            "import-of-stripe-state",
            stateImpMachine,
            stateImpMachine::pollKooptiansNeedingStateImp,
            Duration.ofHours(1));
    this.keychain = keychain;
    this.eventEtl = eventEtl;
    this.stripe = stripe;
  }

  // for testing purposes
  public static void main(String[] args) throws IOException {
    Flags.initFlagz(args);
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.JOOPTICK_IGNITE);
    injector.getInstance(WallClock.class);
    JooptickIgniteStripe ignite;
    try {
      ignite = injector.getInstance(JooptickIgniteStripe.class);
    } catch (Exception e) {
      throw new RuntimeException(e);
    }
    ignite.start();
    System.out.println("started Jooptick ignite, press any key to exit");
  }

  public void start() {
    keychain.getKey(KeyUsage.STRIPE_API);
    stripe.setUpStuffInStripe();
    customerLoop.start();
    checkoutLoop.start();
    quantityLoop.start();
    stateImpLoop.start();
    eventEtl.start();
    logger.atInfo().log("started JooptickIgniteStripe");
  }

  public void onKooptianCreated(Kooptian kooptian) {
    customerLoop.addWork(kooptian);
  }

  public void onSubscriptionUpserted(Kooptian kooptian) {
    checkoutLoop.addWork(kooptian);
    quantityLoop.addWork(kooptian);
  }

  public void onWebhookEvent(StripeEventFromDb event) {
    eventEtl.addWork(event);
  }
}
