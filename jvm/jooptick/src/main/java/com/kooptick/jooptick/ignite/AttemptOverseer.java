package com.kooptick.jooptick.ignite;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.alert.admin.entity.AdminAlertSender;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.function.BiConsumer;
import java.util.function.Consumer;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class AttemptOverseer {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final WallClock clock;
  private final Ktdb ktdb;
  private final AdminAlertSender notifier;
  private final AttemptLimits limits;
  private final AttemptIgnition ignition;
  private final BlockingQueue<Runnable> resumptionCallbacks;
  private final ExecutorService service;

  @Inject
  AttemptOverseer(
      WallClock clock,
      Ktdb ktdb,
      AdminAlertSender notifier,
      AttemptLimits limits,
      AttemptIgnition ignition) {
    this.clock = clock;
    this.ktdb = ktdb;
    this.notifier = notifier;
    this.limits = limits;
    this.ignition = ignition;
    resumptionCallbacks = new LinkedBlockingQueue<>();
    service = Executors.newSingleThreadExecutor(r -> new Thread(r, "attempt resumption loop"));
  }

  void start() {
    service.submit(this::runResumptionCallbacksForever);
  }

  private void runResumptionCallbacksForever() {
    while (true) {
      Runnable callback;
      try {
        callback = resumptionCallbacks.take();
      } catch (InterruptedException e) {
        Thread.currentThread().interrupt();
        logger.atInfo().log("terminating resumption callback loop due to interrupt");
        break;
      }
      try {
        callback.run();
      } catch (Exception e) {
        logger.atSevere().withCause(e).log("error when attempting to run resumption callback");
      }
    }
  }

  void handleAttempt(ImportAttempt attempt, Consumer<Optional<ImportAttempt.Result>> onResult) {
    if (attempt.state().whenEnded().isPresent()) {
      return;
    }
    if (attempt.state().whenAckedByIgnite().isPresent() && !attempt.state().needsResurrection()) {
      return;
    }
    // 1) distinguish between Kooptian- and Ignite-requested import attempts
    // 2) understand how to resume imports by initiating new attempts to pick up where they left off
    // 3) detect when an attempt failed midway
    ImportAttempt.Request request = attempt.request();
    ImportAttempt.State attemptState = attempt.state();
    Optional<ImportState> importState = ktdb.getImportState(request);
    Kooptian kooptian = request.kooptian();
    Instant now = clock.rightNow();
    // make sure we ack the attempt before sending the request to Jooptick.
    if (importState.isPresent() && importState.get().status() == ImportStatus.IN_PROGRESS) {
      if (request.origin() == ImportAttempt.Origin.KOOPTIAN) {
        reject(attempt, "This import is already underway.");
        return;
      }
      Instant deadline = clock.rightNow().plus(Duration.ofSeconds(Flags.ATTEMPT_TIMEOUT_SEC.get()));
      ignition.launchJooptick(request, deadline, this.onAttemptResult(onResult));
    }

    // TODO JooptickIgnite iter
    throw new UnsupportedOperationException("not implemented");
  }

  private void reject(ImportAttempt attempt, String reason) {
    logger.atSevere().log("reject import %s with remark: %s", attempt, reason);
    ImportAttempt.Update update =
        new ImportAttempt.Update(attempt, attempt.state().withRejection(clock.rightNow(), reason));
    ktdb.of(update.from().request().kooptian()).updateAttemptState(update);
  }

  private BiConsumer<ImportAttempt.Request, Optional<ImportAttempt.Result>> onAttemptResult(
      Consumer<Optional<ImportAttempt.Result>> onResult) {
    return (request, result) -> {
      // don't do significant work here. we're in an HTTP executor thread. offload the work, if any.
      resumptionCallbacks.add(() -> onResult.accept(result));
    };
  }

  public void stop() {
    service.shutdownNow();
  }
}
