package com.kooptick.jooptick.ignite.stripe;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.entity.Kooptian;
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
  private final StateMachineLoop<Kooptian> loop;
  private final Ktdb ktdb;
  private final Keychain keychain;

  @Inject
  JooptickIgniteStripe(
      StateMachineLoop.Factory loops,
      @SuppressWarnings("TypeMayBeWeakened") StripeStateMachine machine,
      Ktdb ktdb,
      Keychain keychain) {
    this.ktdb = ktdb;
    this.keychain = keychain;
    loop = loops.create("stripe", machine, this::pollUninitializedCustomers, Duration.ofSeconds(5));
  }

  private Collection<Kooptian> pollUninitializedCustomers() {
    return ktdb.getStripeCustomers().entrySet().stream()
        .filter(e -> e.getKey().enabled())
        .filter(e -> e.getValue().isEmpty())
        .filter(e -> Text.isEmail(e.getKey().username()))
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
    loop.start();
    logger.atInfo().log("started JooptickIgniteStripe");
  }

  public void onKooptianCreated(Kooptian kooptian) {
    loop.addWork(kooptian);
  }
}
