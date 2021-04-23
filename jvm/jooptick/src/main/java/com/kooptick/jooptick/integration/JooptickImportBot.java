package com.kooptick.jooptick.integration;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.geo.TimeZoneService;
import javax.inject.Inject;
import javax.inject.Singleton;

/*
 Some notes about the Google Cloud Run config required for JooptickImportBot to run correctly.

 A single import is fairly expensive in terms of memory and, to a lesser extent, CPU. In this
 regard it makes sense for each request to be fielded by its own JooptickImportBot instance.

 Jooptick's import is always slow, meaning that it takes a good minute, if not longer. If it takes
 even 10 seconds for the Cloud Run instance to spin up, that's not a huge deal. In this regard it
 again makes sense for the JooptickImportBot process to begin and end with a single request.

 Furthermore, we are going to get requests only once in a while. On the high end, there might be 5
 or 10 requests from one especially busy and error-prone Kooptian during a single hour if the
 Kooptian is making lots of Hostfully updates and corrections. Normally 1 or 2 per Kooptian per
 24 hours. If we did have a set of long-lived VMs beefy enough to handle all requests, they would
 be unused 95% of the time. In this regard it again makes sense for us to use a process per request.

 To make Google Cloud Run act like a one-off job runner, we need to work around a couple of design
 choices they made. The first is that GCR processes cannot take command-line arguments. They are
 started as HTTP servers and HTTP is their only way to accept input. The second is that by default
 a single GCR process is configured to accept multiple requests *at the same time*. The third is
 that the process is considered ready for termination as soon as it sends an HTTP response and that
 the max request processing time by default is 5 minutes.

 To work around the first obstacle we have no choice but to make JooptickImportBot an HTTP server.
 The second one is simply a matter of configuration: we can set the max requests per instance. The
 third is also a matter of configuration: we can set the max processing time. (More than 15 minutes
 won't work because GCR claims the right to kill any process after that duration.)

 TL;DR: set the GCR process's max concurrency to 1 and max request/response time to 15 minutes.

 TODO JooptickIgnite iter
   implement the above TL;DR and set the GCR port to 8181
*/

/**
 * The component that performs data imports. If launched by JooptickIgnite, a single import is run.
 * Otherwise, imports for all users are run at some fixed interval. This latter mode is deprecated.
 *
 * <p>See {@link JooptickFlagz#ONE_OFF_RUN}.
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

  public boolean oneOffMode() {
    return JooptickFlagz.ONE_OFF_RUN.get();
  }
}
