package com.kooptick.jooptick.ignite;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.alert.admin.entity.AdminAlertSender;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Instant;
import java.util.Optional;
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
  }

  void handleAttempt(ImportAttempt attempt) {
    checkArgument(attempt.state().whenEnded().isEmpty(), "this attempt already ended");
    // this whole thing might want to be redone to
    // 1) distinguish between Kooptian- and Ignite-requested import attempts
    // 2) understand how to resume imports by initiating new attempts to pick up where they left off
    // 3) detect when an attempt failed midway
    ImportAttempt.Request request = attempt.request();
    ImportAttempt.State attemptState = attempt.state();
    Optional<ImportState> importState = ktdb.getImportState(request);
    Kooptian kooptian = request.kooptian();
    Instant now = clock.rightNow();
    // make sure we ack the attempt before sending the request to Jooptick.
    if (request.origin() == ImportAttempt.Origin.KOOPTIAN) {
      if (importState.isPresent() && importState.get().status() == ImportStatus.IN_PROGRESS) {
        reject(attempt, "This import is already underway.");
        return;
      }
    }
    // TODO JooptickIgnite iter
    throw new UnsupportedOperationException("not implemented");
  }

  private void reject(ImportAttempt attempt, String reason) {
    ktdb.updateAttemptState(
        new ImportAttempt.Update(attempt, attempt.state().withRejection(clock.rightNow(), reason)));
  }

  private void onAttemptResult(ImportAttempt.Request request, ImportAttempt.Result result) {
    if (result.status() == ImportAttempt.Status.MORE_TO_DO) {
      logger.atInfo().log(
          "%s partially completed; will try to pick up where it left off: %s", request, result);
    } else {
      if (result.success().orElse(null) == ImportSuccess.SUCCESS) {
        logger.atInfo().log("%s succeeded: %s", request, result);
      } else {
        logger.atSevere().log("%s failed: %s", request, result);
      }
    }
    // don't do work here. we're in an HTTP executor thread. deposit the work - if any - somewhere.
  }
}
