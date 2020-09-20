package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.main.ServerMain;
import com.kooptick.jooptick.scheduler.IntegrationScheduler;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Jooptick extends ServerMain {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Keychain keychain;
  private final IntegrationScheduler integrationScheduler;

  @Inject
  Jooptick(HttpServer server, Keychain keychain, IntegrationScheduler integrationScheduler) {
    super(server);
    this.keychain = keychain;
    this.integrationScheduler = integrationScheduler;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Jooptick.class);
  }

  @Override
  protected void initBeforeServerStart() {
    logger.atInfo().log("validating KTDB signing key");
    try {
      keychain.getKey(KeyUsage.KTDB_JWT_VERIFICATION);
    } catch (RuntimeException e) {
      logger.atSevere().log("KTDB signing key is invalid!");
      throw e;
    }

    try {
      integrationScheduler.start();
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log("could not start integration scheduler.");
    }
  }
}
