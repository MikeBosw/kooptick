package com.kooptick.jooptick.ignite.imports;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.ignite.imports.Entities.AttemptNeedsAttention;
import com.kooptick.jooptick.imp.endpoint.client.JooptickHttpClient;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.auth.google.GcpAuth;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

/**
 * Launches one-off instances of JooptickImp, either in response to a Kooptian's data refresh
 * request, because it's been 24 hours since the last refresh, or as part of a Kooptian's sign-up.
 */
@Singleton
// Someday may need to be event-based rather than polling-based. Polling just easier for now.
public final class JooptickIgniteImports {

  /*
  RACE CONDITIONS AND RELATED CONSIDERATIONS

  - does the JooptickImpExecutor try to re-run imports that never succeeded, e.g., for bad API keys?

  - can we guarantee that Jooptick only *ever* runs as a result of JooptickIgnite having discovered
    an entry in the import_refresh_request table? to ensure that, JooptickIgnite, when igniting the
    scheduled (once a day) Jooptick runs, might need to issue requests to itself via that table. that
    approach would, courtesy of postgres, guarantee the Kooptian and JooptickIgnite couldn't race.

  - it is assumed that only one JooptickIgniteBot ever runs at one time. otherwise there would be race
    conditions when polling. if we want it to scale horizontally we'll need to shard.

  - a Kooptian must only be permitted to delete refresh requests once the request has been handled. as
    such, the backend must have exclusive permission to update the request's when_terminated column as
    well as its needs_resurrection column. the frontend could otherwise double-launch by requesting,
    deleting, and then re-requesting before the first request's run had finished.
   */

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(help = "whether to disable auto-refresh when in dev", name = "disable_imps")
  private static final Flag<Boolean> DISABLE_AUTO_REFRESH_IN_DEV = Flagz.valueOf(false);

  private final AtomicReference<Optional<StartStop>> lastStepStart =
      new AtomicReference<>(Optional.empty());
  private final ScheduledExecutorService livenessMonitor;
  private final ScheduledExecutorService mutator;
  private final ScheduledExecutorService requestPollExecutor;
  private final ScheduledExecutorService autoRefreshExecutor;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final GcpAuth gcpAuth;
  private final JooptickHttpClient jooptickClient;
  private final ImportStateMachine stateMachine;
  private final LinkedBlockingDeque<ImpAttempt.Request> needsAttention;
  private final Shutdown shutdown;
  private final EventBus bus;
  private final Env env;
  private volatile boolean ready;

  @Inject
  JooptickIgniteImports(
      Ktdb ktdb,
      WallClock clock,
      GcpAuth gcpAuth,
      JooptickHttpClient jooptickClient,
      ImportStateMachine stateMachine,
      Shutdown shutdown,
      EventBus bus,
      Env env) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.gcpAuth = gcpAuth;
    this.jooptickClient = jooptickClient;
    this.stateMachine = stateMachine;
    this.shutdown = shutdown;
    this.bus = bus;
    this.env = env;
    mutator =
        Threads.newSingleThreadScheduledExecutor("import-attempt-state-mutation-loop", shutdown);
    requestPollExecutor = Threads.newSingleThreadScheduledExecutor("import-request-poll", shutdown);
    autoRefreshExecutor = Threads.newSingleThreadScheduledExecutor("import-auto-refresh", shutdown);
    livenessMonitor =
        Threads.newSingleThreadScheduledExecutor("state-machine-liveness-monitor", shutdown);
    needsAttention = new LinkedBlockingDeque<>();
  }

  public void start() {
    bus.register(this);
    mutator.scheduleWithFixedDelay(this::runStateMachineForeverSafely, 0, 1, TimeUnit.SECONDS);
    requestPollExecutor.scheduleWithFixedDelay(
        this::pollForNewKooptianRequestsSafely, 0, 1, TimeUnit.SECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::pollForImpsNeedingRefreshSafely, 0, 30, TimeUnit.SECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::pollForAttemptsNeedingCleanupSafely, 0, 29, TimeUnit.SECONDS);
    livenessMonitor.scheduleWithFixedDelay(
        this::checkLivenessOfStateMachine, 0, 30, TimeUnit.SECONDS);
    gcpAuth.init();
    jooptickClient.init();
    logger.atInfo().log("started JooptickIgniteImports");
  }

  private void runStateMachineForeverSafely() {
    try {
      stateMachine.init();
      ready = true;
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("initiating shutdown because clean-up failed");
      shutdown.initiate();
      return;
    }
    logger.atInfo().log("init is complete; will now service requests...");
    while (true) {
      try {
        ImpAttempt.Request request = needsAttention.take();
        try {
          lastStepStart.set(Optional.of(StartStop.start(clock.rightNow())));
          // this should be virtually instantaneous. if it's not, should get a warning in the logs
          // thanks to the monitoring thread - see checkLivenessOfStateMachine.
          boolean shouldPutBack = stateMachine.step(request);
          if (shouldPutBack) {
            needsAttention.add(request);
            logger.atInfo().log("re-enqueued attempt for further attention");
          }
        } catch (Exception | Error e) {
          logger.atSevere().withCause(e).log("failed to iterate; pausing for 10s: %s", request);
          // This wait is the exception, not the rule. It's not a busy-wait problem.
          //noinspection BusyWait
          Thread.sleep(Duration.ofSeconds(10).toMillis());
        } finally {
          lastStepStart.updateAndGet((o) -> o.map(s -> s.stop(clock.rightNow())));
        }
      } catch (InterruptedException e) {
        logger.atInfo().log("runStateMachineForeverSafely exiting due to interrupt");
        Thread.currentThread().interrupt();
        break;
      }
    }
  }

  private void checkLivenessOfStateMachine() {
    Optional<StartStop> maybe = this.lastStepStart.get();
    if (maybe.isEmpty()) {
      logger.atInfo().log(
          "state machine has not yet done anything; no requests have needed attention");
      return;
    }
    StartStop startStop = maybe.get();
    Duration sinceBegan = Duration.between(startStop.start, clock.rightNow());
    if (startStop.stop.isEmpty()) {
      if (sinceBegan.toSeconds() < 1) {
        logger.atInfo().log(
            "state machine is at work, last update %s millis ago", sinceBegan.toMillis());
      } else if (sinceBegan.toSeconds() < 4) {
        logger.atInfo().log(
            "state machine is at work, last update ~%s seconds ago", sinceBegan.toSeconds());
      } else if (sinceBegan.toSeconds() < 10) {
        logger.atWarning().log(
            "state machine is working slowly, last update ~%s seconds ago", sinceBegan.toSeconds());
      } else {
        logger.atSevere().log(
            "JooptickIgnite state machine has stalled! last update %s seconds ago",
            sinceBegan.toSeconds());
      }
      return;
    }
    Duration sinceStopped = Duration.between(startStop.stop.get(), clock.rightNow());
    if (sinceStopped.toSeconds() < 15) {
      return;
    }
    logger.atInfo().log("state machine last did work %s seconds ago", sinceStopped.toSeconds());
  }

  private void pollForNewKooptianRequestsSafely() {
    try {
      pollForNewKooptianRequests();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling for new Kooptian requests, waiting 15s");
      Threads.sleepInterruptibly(Duration.ofSeconds(15));
    }
  }

  private void pollForImpsNeedingRefreshSafely() {
    try {
      pollForImpsNeedingRefresh();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error enqueuing auto-refreshes");
    }
  }

  private void pollForAttemptsNeedingCleanupSafely() {
    try {
      pollForAttemptsNeedingCleanup();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling for attempts needing cleanup");
    }
  }

  private void pollForNewKooptianRequests() {
    if (!ready) {
      Threads.sleepInterruptibly(Duration.ofSeconds(3));
      if (!ready) {
        logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("waiting for init to complete");
        return;
      }
    }
    ImmutableList<ImpAttempt> impsUnfiltered = ktdb.getImpAttempts();
    ImmutableList<ImpAttempt> impsOfPossibleInterest =
        impsUnfiltered.stream()
            .filter(a -> a.request().origin().isKooptian())
            .filter(a -> a.request().kooptian().enabled())
            .filter(a -> !a.request().kooptian().waitlisted())
            .collect(toImmutableList());
    ImmutableMap<ImpSpec, ImpStateLite> impStates = getImpStates(impsOfPossibleInterest);
    ImmutableList<ImpAttempt> imps =
        impsOfPossibleInterest.stream()
            .peek(
                a -> {
                  if (!impStates.containsKey(a.target())) {
                    logger.atSevere().log(
                        "bug: there is no imp state associated with this imp attempt: %s", a);
                  }
                })
            .filter(a -> impStates.containsKey(a.target()))
            .filter(a -> doesNeedAttention(a, impStates.get(a.target())))
            .collect(toImmutableList());
    logger.atInfo().atMostEvery(10, TimeUnit.SECONDS).log("%s imps needing attention", imps.size());
    imps.forEach(
        a -> {
          if (a.state().whenAckedByIgnite().isEmpty()) {
            logger.atInfo().log("enqueuing new attempt for attention: %s", a.request());
          } else {
            logger.atWarning().atMostEvery(15, TimeUnit.SECONDS).log(
                "enqueuing attempt for further attention: %s", a.request());
          }
          needsAttention.add(a.request());
        });
  }

  private boolean doesNeedAttention(ImpAttempt a, ImpStateLite impState) {
    {
      if (a.state().whenAckedByIgnite().isEmpty()) {
        logger.atInfo().log("not yet acked, will enqueue for attention: %s", a.request());
        return true;
      }
      if (isPastDeadline(a)) {
        logger.atWarning().log("past deadline, will enqueue for attention: %s", a.request());
        return true;
      }
      if (ImpAttempts.isSecretlySuccessful(a, impState)) {
        logger.atWarning().log("secretly successful, will enqueue for attention: %s", a.request());
        return true;
      }
    }
    return false;
  }

  private ImmutableMap<ImpSpec, ImpStateLite> getImpStates(ImmutableList<ImpAttempt> imps) {
    ImmutableMap.Builder<ImpSpec, ImpStateLite> impStatesBuilder = ImmutableMap.builder();
    imps.forEach(
        a ->
            ktdb.getImpStateLite(a.target())
                .ifPresent(state -> impStatesBuilder.put(a.target(), state)));
    return impStatesBuilder.build();
  }

  private boolean isPastDeadline(ImpAttempt a) {
    boolean pastDeadline =
        a.state()
            .deadline()
            .map(deadline -> clock.rightNow().isAfter(deadline.plusSeconds(1)))
            .orElseThrow();
    return pastDeadline && a.state().whenEnded().isEmpty();
  }

  private void pollForImpsNeedingRefresh() {
    if (!ready) {
      Threads.sleepInterruptibly(Duration.ofSeconds(3));
      if (!ready) {
        logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("waiting for init to complete");
        return;
      }
    }
    if (env == Env.DEV && DISABLE_AUTO_REFRESH_IN_DEV.get()) {
      logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log("pretending no imps need a refresh");
      return;
    }
    Instant nHoursAgo = clock.ago(Duration.ofSeconds(ImportFlagz.REFRESH_INTERVAL_SEC.get()));
    ImmutableList<ImpSpecAndState> imps = ktdb.getImpsTerminatedBefore(nHoursAgo);
    if (imps.isEmpty()) {
      final var allImps = ktdb.getImpsTerminatedBefore(clock.rightNow());
      final var nextFive =
          allImps.stream()
              .filter(imp -> imp.request().kooptian().enabled())
              .filter(imp -> !imp.request().kooptian().waitlisted())
              .filter(imp -> !imp.request().kooptian().username().endsWith("@hostfully.com"))
              .filter(imp -> imp.state().lastImpTermination().isPresent())
              .sorted(Comparator.comparing(v -> v.state().lastImpTermination().get()))
              .limit(5)
              .map(imp -> imp.request().kooptian().username())
              .collect(toImmutableList());
      logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log(
          "next five Kooptians to refresh will be: %s", nextFive);
      logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log("no imps need a refresh right now");
      return;
    }
    ImmutableSet<Kooptian> kooptiansWithAttempts =
        ktdb.getImpAttempts().stream().map(a -> a.request().kooptian()).collect(toImmutableSet());
    imps.stream()
        .map(ImpSpecAndState::request)
        .filter(request -> request.kooptian().enabled())
        .filter(request -> !request.kooptian().waitlisted())
        .filter(request -> !request.kooptian().username().endsWith("@hostfully.com"))
        .filter(request -> !kooptiansWithAttempts.contains(request.kooptian()))
        .map(
            request ->
                new ImpAttempt.Request(
                    new ImpAttempt.RequestId(UUID.randomUUID()),
                    request.kooptian(),
                    request.vendor(),
                    request.credentialsHostfully(),
                    ImpAttempt.Origin.IGNITE))
        .forEach(
            r -> {
              logger.atInfo().log("enqueuing refresh attempt for attention: %s", r);
              needsAttention.add(r);
            });
  }

  private void pollForAttemptsNeedingCleanup() {
    ImmutableSet<ImpAttempt.Request> inNeedOfCleanup =
        ktdb.getImpAttempts().stream()
            .filter(
                attempt ->
                    attempt
                        .state()
                        .deadline()
                        .map(
                            deadline ->
                                clock
                                    .rightNow()
                                    .isAfter(
                                        attempt.request().origin().isIgnite()
                                            ? deadline.plus(Duration.ofSeconds(1))
                                            : deadline.plus(Duration.ofMinutes(30))))
                        .orElse(false))
            .map(ImpAttempt::request)
            .collect(toImmutableSet());
    if (inNeedOfCleanup.isEmpty()) {
      logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log("no imp attempts are due for clean-up");
    }
    inNeedOfCleanup.forEach(
        request -> {
          logger.atInfo().log("enqueuing request because it is due for clean-up: %s", request);
          needsAttention.add(request);
        });
  }

  @Subscribe
  void onNeedsAttention(AttemptNeedsAttention event) {
    logger.atInfo().log("enqueuing attempt for attention ASAP: %s", event.request());
    // this happens when there's in-memory knowledge that hasn't yet hit the database. top priority.
    needsAttention.addFirst(event.request());
  }

  private record StartStop(Instant start, Optional<Instant> stop) {
    static StartStop start(Instant instant) {
      return new StartStop(instant, Optional.empty());
    }

    StartStop stop(Instant instant) {
      return new StartStop(this.start, Optional.of(instant));
    }
  }
}
