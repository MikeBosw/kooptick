/*
 * Copyright notice: this file is an altered copy of Worthworth LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.integration.IntegrationScheduler;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public class Jooptick extends ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final IntegrationScheduler integrationScheduler;

  @Inject
  Jooptick(HttpServer server, IntegrationScheduler integrationScheduler) {
    super(server);
    this.integrationScheduler = integrationScheduler;
  }

  public static void main(String[] args) throws Exception {
    ServerMain.run(args, Jooptick.class, App.JOOPTICK);
  }

  @Override
  protected void stop() {
    this.integrationScheduler.stop();
  }

  @Override
  protected void initBeforeServerStart() {
    try {
      // integrationScheduler.start();
    } catch (RuntimeException e) {
      logger.atSevere().log("could not start integration scheduler.");
      throw e;
    }
  }
}
