package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.http.server.HttpServer;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;

/**
 * Kooptick's version of Cloud Functions. Barring some surprise cost, we were going to run our own
 * service to handle special-case API needs unsatisfied by Hasura (like CORS proxying, email, etc),
 * rather than adding yet another type of infrastructure to our stack.
 *
 * <p>But as it turns out, we definitely need to have an actual serverless function: Jooptick
 * itself. As such, we probably want Fooptick to go away. Whatever functionality it provides can be
 * merged into JooptickIgnite. The PDF download can be accomplished by using a Hasura mutation to
 * make the JooptickIgnite process aware of a PDF job to be run, precipitating the generation of a
 * PDF made available at a particular URL using whatever the GCP equivalent is of S3. This process
 * can be handled either directly by JooptickIgnite or indirectly by having JooptickIgnite launch
 * some PDF-creating cloud function.
 *
 * <p>The benefit of eliminating Fooptick is that, apart from the load balancer, only Hasura then
 * speaks directly with the UI. (1) Hasura already handles authorization. (2) Scaling Hasura can
 * always be outsourced to hasura.io, so it's good to keep that option available.
 *
 * <p>HOWEVER
 *
 * <p>Thanks to Stripe requiring webhooks, we do need something like Fooptick after all, that is, an
 * endpoint open to the internet.
 */
public final class Fooptick extends ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Inject
  Fooptick(HttpServer server, Shutdown shutdown) {
    super(server, shutdown);
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fooptick.class, App.valueOf(System.getenv("APP")));
  }

  @Override
  protected void initBeforeServerStart() {
    logger.atInfo().log("initializing");
  }

  @Override
  protected void stop() {
    logger.atInfo().log("stopping");
  }
}
