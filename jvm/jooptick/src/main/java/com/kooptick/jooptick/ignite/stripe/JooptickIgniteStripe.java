package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.ignite.stripe.http.StripeHttpApi;
import com.loopathena.scaffold.auth.key.Keychain;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.thread.async.StateMachineLoop;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

/**
 * Launcher for Stripe-related work that for security reasons can't be initiated by the front-end.
 */
@Singleton
public final class JooptickIgniteStripe {
  private static final FluentLogger logger = forEnclosingClass();

  @FlagInfo(name = "no_stripe", help = "disables Stripe functionality if in dev")
  private static final Flag<Boolean> NO_STRIPE = Flagz.valueOf(false);

  private final Keychain keychain;
  private final StateMachineLoop<Kooptian> customerLoop;
  private final StateMachineLoop<Kooptian> checkoutLoop;
  private final StateMachineLoop<Kooptian> quantityLoop;
  private final StateMachineLoop<Kooptian> stateImpLoop;
  private final StripeEventEtlLoop eventEtl;
  private final StripeHttpApi stripe;
  private final Env env;

  @Inject
  JooptickIgniteStripe(
      Keychain keychain,
      StripeEventEtlLoop eventEtl,
      StripeHttpApi stripe,
      StateMachineLoop.Factory loops,
      StripeCustomerStateMachine customerMachine,
      StripeCheckoutStateMachine checkoutMachine,
      StripeUsageTattlerStateMachine usageMachine,
      StripeSubscriptionImportingStateMachine stateImpMachine,
      Env env) {
    this.env = env;
    customerLoop = loops.create("stripe-customer-creation", customerMachine);
    checkoutLoop = loops.create("stripe-checkout-session-creation", checkoutMachine);
    quantityLoop = loops.create("stripe-usage-reporting", usageMachine);
    stateImpLoop = loops.create("import-of-stripe-state", stateImpMachine);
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
    if (env == Env.DEV && NO_STRIPE.get()) {
      logger.atInfo().log("running with Stripe disabled");
      return;
    }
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
