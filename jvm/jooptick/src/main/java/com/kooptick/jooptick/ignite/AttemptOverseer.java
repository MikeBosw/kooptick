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
import com.worthworth.scaffold.common.alert.admin.entity.Alert;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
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
    ImportAttempt.Request request = attempt.request();
    ImportAttempt.State state = attempt.state();
    Instant now = clock.rightNow();
    Kooptian kooptian = request.kooptian();
    boolean resurrection;
    if (state.whenAcked().isPresent()) {
      // ASSUMPTION: Jooptick Import Bot runs no longer than 15 minutes at a time. If we got
      // here, it means the last import attempt ran out of time and died. Need to resume it.
      long minutesRun =
          Duration.between(state.whenAcked().get(), clock.rightNow()).get(ChronoUnit.MINUTES);
      ImportState importState = ktdb.getImportState(request).orElseThrow();
      if (state.whenAcked().get().isBefore(clock.ago(Duration.ofMinutes(60)))) {
        // this is just way too long. abort as soon as the existing attempt has finished.
        // make sure it's been at least 15 minutes since the last update so that we know JT is dead.
        if (importState.lastUpdate().isBefore(clock.ago(Duration.ofMinutes(15)))) {
          Alert.builder()
              .about("refresh aborting after >= 45 minutes")
              .saying(
                  "refresh %s is being aborted because it has taken %s minutes",
                  attempt, minutesRun)
              .withDebugInfo(request, importState)
              .send(notifier);
          // TODO JooptickIgnite Iter
          //   confirm that this refresh state update stops the import from being refreshed for 12h.
          ktdb.updateRefreshState(
              new ImportAttempt.Update(
                  attempt, state.withRejection(now, "Refresh took too long.")));
        }
        return;
      }
      if (state.whenAcked().get().isBefore(clock.ago(Duration.ofMinutes(15)))) {
        if (importState.lastUpdate().isBefore(clock.ago(Duration.ofMinutes(15)))) {
          Alert.builder()
              .about("refresh taking too long")
              .saying("refresh for %s has taken %s minutes", kooptian, minutesRun)
              .withDebugInfo(request)
              .send(notifier);
          resurrection = true;
        } else {
          return;
        }
      } else {
        return;
      }
    } else {
      resurrection = false;
    }
    ImportAttempt.State stateWithAck = state.withWhenAcked(now);
    AttemptLimits.AttemptRejection rejection = limits.canRefresh(attempt.acks());
    if (rejection.isPresent()) {
      ktdb.updateRefreshState(
          new ImportAttempt.Update(attempt, stateWithAck.withRejection(now, rejection.remark())));
      return;
    }
    if (!resurrection && ktdb.isImportInProgress(attempt.target())) {
      ktdb.updateRefreshState(
          new ImportAttempt.Update(
              attempt, stateWithAck.withRejection(now, "Refresh is already underway.")));
      // this should absolutely never happen - it means that somehow an import was started for
      // these credentials via some mechanism other than the logic inside this method, or that
      // a bug in this method's logic is causing double-runs.
      Alert.builder()
          .about("duplicate data refresh attempted")
          .saying(
              "found a pending refresh request for %s, but their import is already running",
              kooptian)
          .withDebugInfo(request)
          .send(notifier);
      return;
    }
    // this prevents us from double-servicing a request / double-launching an import.
    // does not work if we ever have multiple JooptickIgnite instances!
    ImportAttempt refreshWithAck =
        ktdb.updateRefreshState(new ImportAttempt.Update(attempt, stateWithAck));
    try {
      ignition.launchJooptick(request, this::onAttemptResult);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to launch Jooptick; request: %s", request);
      ktdb.updateRefreshState(
          new ImportAttempt.Update(refreshWithAck, stateWithAck.withWhenEnded(now)));
    }
  }

  private void onAttemptResult(ImportAttempt.Request request, ImportAttempt.Result result) {
    if (result.status() == ImportStatus.IN_PROGRESS) {
      logger.atInfo().log("% partially completed; will try to pick up where it left off", request);
    } else {
      String requestId = request.requestId().string();
      if (result.success() == ImportSuccess.SUCCESS) {
        logger.atInfo().log("import attempt %s succeeded", requestId);
      } else {
        logger.atSevere().log("import attempt %s failed: %s", requestId, request);
      }
    }
    // TODO JooptickIgnite iter
    throw new UnsupportedOperationException("Unimplemented method.");
  }
}
