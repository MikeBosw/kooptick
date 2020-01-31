package com.kooptick.fick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.auth.key.KeyUsage;
import com.kooptick.fick.auth.key.Keychain;
import com.kooptick.fick.hoom.HoomClientAdmin;
import com.kooptick.fick.main.ServerMain;
import java.util.concurrent.ExecutionException;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Fick extends ServerMain {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HoomClientAdmin hoom;
  private final Keychain keychain;

  @Inject
  Fick(HttpServer server, HoomClientAdmin hoom, Keychain keychain) {
    super(server);
    this.hoom = hoom;
    this.keychain = keychain;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Fick.class);
  }

  @Override
  protected void initBeforeServerStart() {
    logger.atInfo().log("Confirming Hoom connectivity");
    try {
      hoom.fetchFreshFickHat4J().get();
    } catch (InterruptedException | ExecutionException e) {
      logger.atSevere().withCause(e).log("Hoom is offline or inaccessible!");
    }
    logger.atInfo().log("Validating Hoom signing key");
    try {
      keychain.getKey(KeyUsage.HOOM_JWT_VERIFICATION);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("Hoom signing key is invalid!");
    }
  }
}
