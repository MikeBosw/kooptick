package com.kooptick.jooptick.ignite;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportAttempt.ImportAttemptRequest;
import com.kooptick.jooptick.entity.integration.ImportAttempt.ImportAttemptState;
import com.kooptick.jooptick.entity.integration.ImportAttempt.ImportRefreshRequestId;
import com.kooptick.jooptick.entity.integration.ImportAttempt.ImportRefreshUpdate;
import com.kooptick.jooptick.entity.integration.ImportSpecAndState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.ignite.RefreshLimiter.RefreshRejection;
import com.kooptick.jooptick.integration.JooptickImportClient;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.alert.admin.AdminNotifier;
import com.worthworth.scaffold.common.alert.admin.entity.Alert;
import com.worthworth.scaffold.common.auth.gcp.GcpAuth;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

/*

RACE CONDITIONS AND RELATED CONSIDERATIONS

- does the IntegrationScheduler try to re-run imports that never succeeded, e.g., for bad API keys?

- can we guarantee that Jooptick only *ever* runs as a result of JooptickManager having discovered
  an entry in the import_refresh_request table? to ensure that, JooptickManager, when igniting the
  scheduled (once a day) Jooptick runs, might need to issue requests to itself via that table. that
  approach would, courtesy of postgres, guarantee the Kooptian and JooptickManager couldn't race.

- it is assumed that only one JooptickIgniteBot ever runs at one time. otherwise there would be race
  conditions in pollAndHandleAll. if we want it to scale horizontally we'll need to shard.

- a Kooptian must only be permitted to delete refresh requests once the request has been handled. as
  such, the backend must have exclusive permission to update the request's when_terminated column.
  the frontend could otherwise double-launch by requesting, deleting, and then re-requesting before
  the first request's run had finished.

 */

/**
 * Launches one-off instances of JooptickImport, either in response to a Kooptian's data refresh
 * request, because it's been 24 hours since the last refresh, or as part of a Kooptian's sign-up.
 */
@Singleton
public final class JooptickIgniteBot {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final ScheduledExecutorService requestPollExecutor;
  private final ScheduledExecutorService autoRefreshExecutor;
  private final Ktdb ktdb;
  private final RefreshLimiter limiter;
  private final WallClock clock;
  private final RefreshIgnition ignition;
  private final AdminNotifier notifier;
  private final GcpAuth auth;
  private final JooptickImportClient jooptick;

  @Inject
  JooptickIgniteBot(
      Ktdb ktdb,
      RefreshLimiter limiter,
      WallClock clock,
      RefreshIgnition ignition,
      AdminNotifier notifier,
      GcpAuth auth,
      JooptickImportClient jooptick) {
    this.ktdb = ktdb;
    this.limiter = limiter;
    this.clock = clock;
    this.ignition = ignition;
    this.notifier = notifier;
    this.auth = auth;
    this.jooptick = jooptick;
    requestPollExecutor =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              Thread thread = new Thread(r);
              thread.setName("request-poll");
              return thread;
            });
    autoRefreshExecutor =
        Executors.newSingleThreadScheduledExecutor(
            r -> {
              Thread thread = new Thread(r);
              thread.setName("import-auto-refresh");
              return thread;
            });
  }

  public void start() {
    requestPollExecutor.scheduleWithFixedDelay(
        this::pollRefreshRequestsSafely, 0, 500, TimeUnit.MILLISECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::enqueueRegularRefreshesSafely, 0, 30, TimeUnit.SECONDS);
    auth.init();
    jooptick.init();
    logger.atInfo().log("started Jooptick Ignite");
  }

  private void enqueueRegularRefreshesSafely() {
    try {
      enqueueRegularRefreshes();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error enqueuing auto-refreshes");
    }
  }

  private void pollRefreshRequestsSafely() {
    try {
      pollAndHandleAll();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling requests");
    }
  }

  private void enqueueRegularRefreshes() {
    ImmutableList<ImportAttemptRequest> overdue =
        ktdb.getLiteImportsTerminatedBefore(clock.ago(Duration.ofHours(12))).stream()
            .filter(ImportSpecAndState::succeededEver)
            .map(ImportSpecAndState::request)
            .map(
                r ->
                    new ImportAttemptRequest(
                        new ImportRefreshRequestId(UUID.randomUUID()),
                        r.kooptian(),
                        r.vendor(),
                        r.credentialsHostfully(),
                        ImportAttempt.Origin.IGNITE))
            .collect(toImmutableList());
    ktdb.insertRefreshRequestsIfAbsent(overdue);
  }

  private void pollAndHandleAll() {
    ktdb.getRefreshes().forEach(this::handleRefresh);
  }

  private void handleRefresh(ImportAttempt refresh) {
    Instant now = clock.rightNow();
    ImportAttemptRequest request = refresh.request();
    ImportAttemptState state = refresh.state();
    if (state.whenEnded().isPresent()) {
      return;
    }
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
                  refresh, minutesRun)
              .withDebugInfo(request, importState)
              .send(notifier);
          // TODO JooptickIgnite Iter
          //   confirm that this refresh state update stops the import from being refreshed for 12h.
          ktdb.updateRefreshState(
              new ImportRefreshUpdate(refresh, state.withRejection(now, "Refresh took too long.")));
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
    ImportAttemptState stateWithAck = state.withWhenAcked(now);
    RefreshRejection rejection = limiter.canRefresh(refresh.acks());
    if (rejection.isPresent()) {
      ktdb.updateRefreshState(
          new ImportRefreshUpdate(refresh, stateWithAck.withRejection(now, rejection.remark())));
      return;
    }
    if (!resurrection && ktdb.isImportInProgress(refresh.target())) {
      ktdb.updateRefreshState(
          new ImportRefreshUpdate(
              refresh, stateWithAck.withRejection(now, "Refresh is already underway.")));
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
        ktdb.updateRefreshState(new ImportRefreshUpdate(refresh, stateWithAck));
    try {
      ignition.launchJooptick(request);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to launch Jooptick; request: %s", request);
      ktdb.updateRefreshState(
          new ImportRefreshUpdate(refreshWithAck, stateWithAck.withWhenEnded(now)));
    }
  }

  public void stop() {}
}
