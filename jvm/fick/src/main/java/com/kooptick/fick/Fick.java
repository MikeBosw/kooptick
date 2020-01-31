package com.kooptick.fick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.fick.hoom.HoomClientAdmin;
import com.kooptick.fick.main.ServerMain;
import java.util.concurrent.ExecutionException;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Fick extends ServerMain {

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final HoomClientAdmin hoom;

  @Inject
  Fick(HttpServer server, HoomClientAdmin hoom) {
    super(server);
    this.hoom = hoom;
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
  }
}
