package com.kooptick.jooptick.integration;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.geo.TimeZoneService;
import javax.inject.Inject;
import javax.inject.Singleton;

/**
 * The component that performs data imports. If launched by JooptickIgnite, a single import is run.
 * Otherwise, all imports for all users are run at some fixed interval.
 *
 * <p>See {@link SchedulerFlagz#ONE_OFF_RUN}.
 */
@Singleton
public final class JooptickImportBot {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final IntegrationScheduler integrationScheduler;
  private final TimeZoneService timeZoneService;
  private final VendorFetchScheduler vendorFetchScheduler;

  @Inject
  JooptickImportBot(
      IntegrationScheduler integrationScheduler,
      TimeZoneService timeZoneService,
      VendorFetchScheduler vendorFetchScheduler) {
    this.integrationScheduler = integrationScheduler;
    this.timeZoneService = timeZoneService;
    this.vendorFetchScheduler = vendorFetchScheduler;
  }

  public void start() {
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

  public void stop() {
    this.integrationScheduler.stop();
  }
}
