package com.kooptick.jooptick.ignite;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.ignite.alert.JooptickIgniteAlerts;
import com.kooptick.jooptick.ignite.email.JooptickIgniteEmail;
import com.kooptick.jooptick.ignite.imports.JooptickIgniteImports;
import com.kooptick.jooptick.ignite.prune.JooptickIgniteDbPruning;
import com.kooptick.jooptick.ignite.pubsub.JooptickIgnitePubSub;
import com.kooptick.jooptick.ignite.stripe.JooptickIgniteStripe;
import com.kooptick.jooptick.ignite.upload.JooptickIgniteBlobStorage;
import com.loopathena.scaffold.auth.google.GcpAuth;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * Monolith responsible for kicking off all work based on changes in the db or in other external
 * state. Said work may or may not be executed directly within the JooptickIgnite instance.
 *
 * <p>Launches one-off instances of JooptickImp, either in response to a Kooptian's data refresh
 * request, because it's been N hours since the last refresh, or as part of a Kooptian's sign-up.
 *
 * <p>Sends client emails on behalf of Kooptians.
 *
 * <p>Sends alerts.
 *
 * <p>Creates customer entities in Stripe for new Kooptians.
 */
@Singleton
public final class JooptickIgniteBot {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final JooptickIgniteEmail email;
  private final JooptickIgniteAlerts alerts;
  private final JooptickIgniteStripe stripe;
  private final JooptickIgniteImports imports;
  private final JooptickIgniteBlobStorage uploads;
  private final JooptickIgniteDbPruning pruning;
  private final JooptickIgnitePubSub pubSub;
  private final OneOffMigrations migrations;
  private final GcpAuth gcpAuth;

  @Inject
  JooptickIgniteBot(
      JooptickIgniteEmail email,
      JooptickIgniteAlerts alerts,
      JooptickIgniteStripe stripe,
      JooptickIgniteImports imports,
      JooptickIgniteBlobStorage uploads,
      JooptickIgniteDbPruning pruning,
      JooptickIgnitePubSub pubSub,
      OneOffMigrations migrations,
      GcpAuth gcpAuth) {
    this.email = email;
    this.alerts = alerts;
    this.stripe = stripe;
    this.imports = imports;
    this.uploads = uploads;
    this.pruning = pruning;
    this.pubSub = pubSub;
    this.migrations = migrations;
    this.gcpAuth = gcpAuth;
  }

  public void start() {
    gcpAuth.init();
    migrations.run();
    imports.start();
    email.start();
    alerts.start();
    stripe.start();
    uploads.start();
    pruning.start();
    pubSub.start();
    logger.atInfo().log("started Jooptick Ignite");
  }

  public void stop() {
    pubSub.stop();
  }
}
