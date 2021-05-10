package com.kooptick.jooptick.ignite;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportSpecAndState;
import com.kooptick.jooptick.integration.JooptickImportClient;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.auth.gcp.GcpAuth;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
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
  private final WallClock clock;
  private final GcpAuth auth;
  private final JooptickImportClient jooptick;
  private final AttemptOverseer overseer;

  @Inject
  JooptickIgniteBot(
      Ktdb ktdb,
      WallClock clock,
      GcpAuth auth,
      JooptickImportClient jooptick,
      AttemptOverseer overseer) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.auth = auth;
    this.jooptick = jooptick;
    this.overseer = overseer;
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
        this::pollRefreshRequestsSafely, 0, 1, TimeUnit.SECONDS);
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
    ImmutableList<ImportAttempt.Request> overdue =
        ktdb.getLiteImportsTerminatedBefore(clock.ago(Duration.ofHours(12))).stream()
            .filter(ImportSpecAndState::succeededEver)
            .map(ImportSpecAndState::request)
            .map(
                r ->
                    new ImportAttempt.Request(
                        new ImportAttempt.RequestId(UUID.randomUUID()),
                        r.kooptian(),
                        r.vendor(),
                        r.credentialsHostfully(),
                        ImportAttempt.Origin.IGNITE))
            .collect(toImmutableList());
    ktdb.insertRefreshRequestsIfAbsent(overdue);
  }

  private void pollAndHandleAll() {
    ktdb.getRefreshes().forEach(overseer::handleAttempt);
  }

  public void stop() {}
}
