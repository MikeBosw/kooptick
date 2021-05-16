package com.kooptick.jooptick.ignite;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportSpecAndState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.integration.endpoint.client.JooptickHttpClient;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.auth.gcp.GcpAuth;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.Optional;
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
  private final ScheduledExecutorService importCleaner;
  private final ScheduledExecutorService requestPollExecutor;
  private final ScheduledExecutorService autoRefreshExecutor;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final GcpAuth auth;
  private final JooptickHttpClient jooptick;
  private final AttemptOverseer overseer;
  private volatile boolean cleanedUp;
  private final Shutdown shutdown;

  @Inject
  JooptickIgniteBot(
      Ktdb ktdb,
      WallClock clock,
      GcpAuth auth,
      JooptickHttpClient jooptick,
      AttemptOverseer overseer,
      Shutdown shutdown) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.auth = auth;
    this.jooptick = jooptick;
    this.overseer = overseer;
    this.shutdown = shutdown;
    importCleaner =
        Executors.newSingleThreadScheduledExecutor(r -> new Thread(r, "import-cleaner"));
    requestPollExecutor =
        Executors.newSingleThreadScheduledExecutor(r -> new Thread(r, "request-poll"));
    autoRefreshExecutor =
        Executors.newSingleThreadScheduledExecutor(r -> new Thread(r, "import-auto-refresh"));
  }

  public void start() {
    importCleaner.submit(this::cleanUpImportsSafely);
    requestPollExecutor.scheduleWithFixedDelay(
        this::pollRefreshRequestsSafely, 0, 1, TimeUnit.SECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::enqueueRegularRefreshesSafely, 0, 30, TimeUnit.SECONDS);
    auth.init();
    jooptick.init();
    overseer.start();
    logger.atInfo().log("started Jooptick Ignite");
  }

  private void cleanUpImportsSafely() {
    try {
      cleanUpImports();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("initiating shutdown because clean-up failed");
      shutdown.initiate();
    }
  }

  private void cleanUpSingleImport(ImportAttempt attempt) {
    ktdb.of(attempt.request().kooptian()).deleteAttemptIfPresent(attempt);
  }

  private void cleanUpImports() {
    ImmutableList<ImportAttempt> attempts = ktdb.getImportAttempts();
    Optional<Instant> maxDeadline =
        attempts.stream()
            .map(a -> a.state().deadline())
            .filter(Optional::isPresent)
            .map(Optional::get)
            .max(Comparator.naturalOrder());
    if (maxDeadline.isPresent()) {
      if (maxDeadline.get().isAfter(clock.rightNow())) {
        Duration waitTime = Duration.between(clock.rightNow(), maxDeadline.get().plusSeconds(3));
        logger.atInfo().log("waiting %s to clean up stale imports and import attempts");
        try {
          Thread.sleep(waitTime.toMillis());
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          throw new RuntimeException("interrupted when trying to clean up import state");
        }
      }
    }
    ktdb.getImportAttempts().stream()
        .filter(a -> a.state().whenEnded().isEmpty())
        .forEach(
            attempt -> {
              if (attempt.request().origin() == ImportAttempt.Origin.IGNITE) {
                logger.atInfo().log("deleting overdue auto-scheduled import: %s", attempt);
                ktdb.of(attempt.request().kooptian()).deleteAttemptIfPresent(attempt);
              } else {
                logger.atInfo().log("marking overdue import attempt as terminated: %s", attempt);
                ImportAttempt.Update update =
                    new ImportAttempt.Update(
                        attempt, attempt.state().withWhenEnded(clock.rightNow()));
                ktdb.of(update.from().request().kooptian()).updateAttemptState(update);
              }
            });
    ktdb.getUnderwayImports()
        .forEach(
            i -> {
              logger.atInfo().log("marking overdue import as terminated: %s", i);
              ktdb.of(i.request().kooptian()).updateImport(i.state().withFailure("timed out"));
            });
    logger.atInfo().log("clean-up is complete; ready to service requests");
    cleanedUp = true;
  }

  private void enqueueRegularRefreshesSafely() {
    try {
      enqueueRefreshAttempts();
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

  private void enqueueRefreshAttempts() {
    if (!cleanedUp) {
      return;
    }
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
    overdue.forEach(
        request ->
            ktdb.withWriteLock(
                request.kooptian(),
                db -> {
                  ImportState importState = ktdb.getImportState(request).orElseThrow();
                  if (importState.status() == ImportStatus.IN_PROGRESS) {
                    // somebody *just* initiated an attempt, be it a separate thread or the
                    // Kooptian.
                    return;
                  }
                  db.insertAttemptRequestIfAbsent(request);
                }));
  }

  private void pollAndHandleAll() {
    if (!cleanedUp) {
      return;
    }
    // TODO JooptickIgnite iter: we have too much room for race conditions by letting multiple
    //  threads update ImportAttempt state in the database at the same time. Un-fuck this somehow.
    ktdb.getImportAttempts()
        .forEach(
            attempt ->
                overseer.handleAttempt(
                    attempt, (resultMaybe) -> handleResult(attempt, resultMaybe)));
  }

  private void handleResult(ImportAttempt attempt, Optional<ImportAttempt.Result> resultMaybe) {
    if (resultMaybe.isEmpty()) {
      logger.atSevere().log("%s suffered an outage: %s", attempt.request());
      Duration wait;
      Optional<ImportAttempt> fromDb = ktdb.getImportAttempt(attempt.request().requestId());
      if (fromDb.isEmpty()) {
        return;
      }
      Instant deadline = fromDb.get().state().deadline().orElse(Instant.EPOCH);
      if (clock.rightNow().isAfter(deadline.minus(Duration.ofSeconds(3)))) {
        wait = Duration.ZERO;
      } else {
        wait = Duration.between(clock.rightNow(), deadline.plusSeconds(1));
      }
      importCleaner.schedule(
          () -> cleanUpSingleImport(attempt), wait.toMillis(), TimeUnit.MILLISECONDS);
      return;
    }
    ImportAttempt.Result result = resultMaybe.get();
    if (result.status() != ImportAttempt.Status.MORE_TO_DO) {
      if (result.success().orElse(null) == ImportSuccess.SUCCESS) {
        logger.atInfo().log("%s succeeded: %s", attempt.request(), result);
      } else {
        logger.atSevere().log("%s failed: %s", attempt.request(), result);
      }
      if (attempt.request().origin() == ImportAttempt.Origin.IGNITE) {
        // this isn't strictly necessary, as the frontend should be doing it.
        ktdb.of(attempt.request().kooptian()).deleteAttemptIfPresent(attempt);
      }
    }
    logger.atInfo().log(
        "%s partially completed; will try to resume import: %s", attempt.request(), result);

    ImportAttempt.Update update =
        new ImportAttempt.Update(attempt, attempt.state().withNeedsResurrection());
    ktdb.of(update.from().request().kooptian()).updateAttemptState(update);
  }

  public void stop() {
    overseer.stop();
  }
}
