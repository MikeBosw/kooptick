/*
 * Copyright notice: this file is an altered copy of Worthworth LLC's "Scaffold" software.
 *
 * For license details, see: jvm/jooptick/src/main/java/com/worthworth/scaffold/LICENSE.md
 */
package com.kooptick.jooptick;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.geo.TimeZoneService;
import com.kooptick.jooptick.integration.IntegrationScheduler;
import com.kooptick.jooptick.integration.VendorFetchScheduler;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.main.ServerMain;
import javax.inject.Inject;
import org.glassfish.grizzly.http.server.HttpServer;

public final class Jooptick extends ServerMain {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final IntegrationScheduler integrationScheduler;
  private final TimeZoneService timeZoneService;
  private final VendorFetchScheduler vendorFetchScheduler;

  @Inject
  Jooptick(
      HttpServer server,
      IntegrationScheduler integrationScheduler,
      TimeZoneService timeZoneService,
      VendorFetchScheduler vendorFetchScheduler) {
    super(server);
    this.integrationScheduler = integrationScheduler;
    this.timeZoneService = timeZoneService;
    this.vendorFetchScheduler = vendorFetchScheduler;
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
      timeZoneService.init();
    } catch (RuntimeException e) {
      logger.atSevere().log("could not start time zone service");
      throw e;
    }
    try {
      vendorFetchScheduler.start();
    } catch (RuntimeException e) {
      logger.atSevere().log("could not start integration scheduler.");
      throw e;
    }
    try {
      integrationScheduler.start();
    } catch (RuntimeException e) {
      logger.atSevere().log("could not start integration scheduler.");
      throw e;
    }
  }

  @Override
  protected boolean skipHttpStart() {
    // Inhibit HTTP service because we are separating all user-facing HTTP endpoints into its own
    // process, Fooptick, which serves as our cloud functions. Or some of our cloud functions, at
    // least. We use actual cloud functions for triggering integration runs.
    return true;
  }
}
