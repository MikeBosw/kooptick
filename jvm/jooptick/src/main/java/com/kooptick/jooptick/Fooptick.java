package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

/**
 * Kooptick's version of Cloud Functions. Barring some surprise cost, we are going to run our own
 * service to handle special-case API needs unsatisfied by Hasura (like CORS proxying, email, etc),
 * rather than adding yet another type of infrastructure to our stack.
 */
public final class Fooptick extends ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Inject
  Fooptick(HttpServer server) {
    super(server);
  }

  @Override
  protected void stop() {
    logger.atInfo().log("stopping");
  }

  @Override
  protected void initBeforeServerStart() {
    logger.atInfo().log("initializing");
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fooptick.class, App.FOOPTICK);
  }
}
