package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.alert.KtdbAlertWriterInit;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.loopathena.scaffold.auth.key.Keychain;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.http.server.HttpServer;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.main.ServerMain;
import javax.inject.Inject;

/**
 * Kooptick's version of Cloud Functions. Barring some surprise cost, we were going to run our own
 * service to handle special-case API needs unsatisfied by Hasura (like CORS proxying, email, etc),
 * rather than adding yet another type of infrastructure to our stack.
 *
 * <p>But as it turns out, we definitely need to have an actual serverless function: the vendor
 * import itself. As such, we probably want any direct communication between the frontend and
 * Fooptick to go away. Whatever functionality it provides can be merged into JooptickIgnite. The
 * PDF download can be accomplished by using a Hasura mutation to make the JooptickIgnite process
 * aware of a PDF job to be run, precipitating the generation of a PDF made available at a
 * particular URL using a GCP bucket. This process can be handled either directly by JooptickIgnite
 * or indirectly by having JooptickIgnite launch some PDF-creating cloud function.
 *
 * <p>The benefit of eliminating Fooptick is that, apart from the load balancer, only Hasura then
 * speaks directly with the UI. (1) Hasura already handles authorization. (2) Scaling Hasura can
 * always be outsourced to hasura.io, so it's good to keep that option available.
 *
 * <p>HOWEVER
 *
 * <p>Thanks to Stripe requiring webhooks, we do need an endpoint open to the internet, so Fooptick
 * still needs to exist even when direct communication with the frontend has been eliminated.
 */
public final class Fooptick extends ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Keychain keychain;
  private final KtdbAlertWriterInit alerter;

  @Inject
  Fooptick(
      HttpServer server,
      Startup startup,
      Shutdown shutdown,
      Keychain keychain,
      KtdbAlertWriterInit alerter) {
    super(server, startup, shutdown);
    this.keychain = keychain;
    this.alerter = alerter;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fooptick.class, () -> App.valueOf(System.getenv("APP")));
  }

  private void assertWebhookKey() {
    keychain.getKey(KeyUsage.STRIPE_WEBHOOK);
  }

  @Override
  protected void initBeforeServerStart() {
    alerter.init();
    logger.atInfo().log("initializing");
    if (App.valueOf(System.getenv("APP")) == App.FOOPTICK_HOOKED) {
      assertWebhookKey();
    }
  }

  @Override
  protected void stop() {
    logger.atInfo().log("stopping");
  }
}
