package com.kooptick.fick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.auth.key.KeyUsage;
import com.kooptick.fick.auth.key.Keychain;
import com.kooptick.fick.hoom.HoomClientAdmin;
import com.kooptick.fick.main.ServerMain;
import com.kooptick.fick.scheduler.IntegrationScheduler;
import java.util.concurrent.ExecutionException;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Fick extends ServerMain {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HoomClientAdmin hoomAdmin;
  private final Keychain keychain;
  private final IntegrationScheduler integrationScheduler;

  @Inject
  Fick(
      HttpServer server,
      HoomClientAdmin hoomAdmin,
      Keychain keychain,
      IntegrationScheduler integrationScheduler) {
    super(server);
    this.hoomAdmin = hoomAdmin;
    this.keychain = keychain;
    this.integrationScheduler = integrationScheduler;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fick.class);
  }

  @Override
  protected void initBeforeServerStart() {
    logger.atInfo().log("validating Hoom signing key");
    try {
      keychain.getKey(KeyUsage.HOOM_JWT_VERIFICATION);
    } catch (RuntimeException e) {
      logger.atSevere().log("Hoom signing key is invalid!");
      throw e;
    }

    logger.atInfo().log("confirming Hoom connectivity");
    try {
      hoomAdmin.fetchFreshFickHat4J().get();
    } catch (InterruptedException | ExecutionException e) {
      logger.atSevere().log("Hoom is offline or inaccessible!");
      throw new RuntimeException(e);
    }

    try {
      integrationScheduler.start4J().get();
    } catch (InterruptedException | ExecutionException e) {
      logger.atSevere().log("could not start integration scheduler.");
    }
  }
}
