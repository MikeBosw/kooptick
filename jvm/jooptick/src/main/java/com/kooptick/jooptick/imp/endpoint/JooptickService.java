package com.kooptick.jooptick.imp.endpoint;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpAttempt.RequestId;
import com.kooptick.jooptick.imp.JooptickImpExecutor;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.inject.Inject;

@Singleton
public final class JooptickService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final AtomicBoolean unused = new AtomicBoolean(true);
  private final ScheduledExecutorService service;
  private final JooptickImpExecutor scheduler;
  private final Shutdown shutdown;
  private final WallClock clock;

  @Inject
  JooptickService(JooptickImpExecutor scheduler, Shutdown shutdown, WallClock clock) {
    this.scheduler = scheduler;
    this.shutdown = shutdown;
    this.clock = clock;
    service =
        new ScheduledThreadPoolExecutor(
            1,
            (r) -> {
              Thread t = new Thread(r);
              t.setDaemon(true);
              return t;
            });
    shutdown.addCeremony("halt %s".formatted(scheduler), scheduler::stop);
  }

  public ImpAttempt.Result run(RequestId refreshRequestId, Instant timeout) {
    try {
      if (!unused.compareAndSet(true, false)) {
        logger.atSevere().log("this Jooptick instance has already serviced a request");
        shutdown.initiate();
        return new ImpAttempt.Result(
            ImpAttempt.Status.NOT_STARTED,
            ImpAttempt.ServiceProblem.TEMPORARILY_UNAVAILABLE,
            Optional.empty());
      }
      if (clock.rightNow().isAfter(timeout.minus(Duration.ofSeconds(30)))) {
        logger.atSevere().log("import request's timeout is in the past or too tight; rejecting");
        return new ImpAttempt.Result(
            ImpAttempt.Status.NOT_STARTED,
            ImpAttempt.ServiceProblem.TIMEOUT_TOO_TIGHT,
            Optional.empty());
      }
      logger.atInfo().log("import request received: %s", refreshRequestId);
      service.schedule(
          shutdown::initiate,
          Duration.between(clock.rightNow(), timeout).toMillis(),
          TimeUnit.MILLISECONDS);
      // I'm adding a buffer of 10 seconds here on the very off chance that it somehow takes more
      // than a second to write an update to the database and the service's visible effect thus goes
      // past the timeout.
      ImpAttempt.Result result =
          scheduler.runRequest(refreshRequestId, timeout.minus(Duration.ofSeconds(12)));
      logger.atInfo().log("import result: %s", result);
      return result;
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("import request failed: %s", refreshRequestId);
      return new ImpAttempt.Result(
          ImpAttempt.Status.NOT_STARTED, ImpAttempt.ServiceProblem.BUG, Optional.empty());
    } finally {
      service.schedule(shutdown::initiate, 1, TimeUnit.SECONDS);
    }
  }
}
