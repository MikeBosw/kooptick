package com.kooptick.jooptick.ignite;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpSpecAndState;
import com.kooptick.jooptick.ignite.Entities.AttemptNeedsAttention;
import com.kooptick.jooptick.ignite.alert.JooptickIgniteAlerts;
import com.kooptick.jooptick.ignite.email.JooptickIgniteEmail;
import com.kooptick.jooptick.ignite.stripe.JooptickIgniteStripe;
import com.kooptick.jooptick.imp.endpoint.client.JooptickHttpClient;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.auth.gcp.GcpAuth;
import com.worthworth.scaffold.common.process.Shutdown;
import com.worthworth.scaffold.common.thread.Threads;
import com.worthworth.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

/*

RACE CONDITIONS AND RELATED CONSIDERATIONS

- does the JooptickImpExecutor try to re-run imports that never succeeded, e.g., for bad API keys?

- can we guarantee that Jooptick only *ever* runs as a result of JooptickIgnite having discovered
  an entry in the import_refresh_request table? to ensure that, JooptickIgnite, when igniting the
  scheduled (once a day) Jooptick runs, might need to issue requests to itself via that table. that
  approach would, courtesy of postgres, guarantee the Kooptian and JooptickIgnite couldn't race.

- it is assumed that only one JooptickIgniteBot ever runs at one time. otherwise there would be race
  conditions in pollAndHandleAll. if we want it to scale horizontally we'll need to shard.

- a Kooptian must only be permitted to delete refresh requests once the request has been handled. as
  such, the backend must have exclusive permission to update the request's when_terminated column as
  well as its needs_resurrection column. the frontend could otherwise double-launch by requesting,
  deleting, and then re-requesting before the first request's run had finished.

 */

/**
 * Monolith responsible for kicking off all work based on changes in the db or in other external
 * state. Said work may or may not be executed directly within the JooptickIgnite instance.
 *
 * <p>Launches one-off instances of JooptickImp, either in response to a Kooptian's data refresh
 * request, because it's been 24 hours since the last refresh, or as part of a Kooptian's sign-up.
 *
 * <p>Sends client emails on behalf of Kooptians.
 *
 * <p>Sends alerts.
 *
 * <p>Creates customer entities in Stripe for new Kooptians.
 */
@Singleton
// Someday may need to be event-based rather than polling-based. Polling just easier for now.
public final class JooptickIgniteBot {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(help = "whether to disable auto-refresh when in dev", name = "disable_auto_refresh")
  private static final Flag<Boolean> DISABLE_AUTO_REFRESH_IN_DEV = Flagz.valueOf(false);

  private final ScheduledExecutorService mutator;
  private final ScheduledExecutorService requestPollExecutor;
  private final ScheduledExecutorService autoRefreshExecutor;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final GcpAuth auth;
  private final JooptickHttpClient jooptick;
  private final AttemptStateMachine stateMachine;
  private volatile boolean ready;
  private final Shutdown shutdown;
  private final LinkedBlockingDeque<ImpAttempt.Request> needsAttention;
  private final EventBus bus;
  private final JooptickIgniteEmail email;
  private final JooptickIgniteAlerts alerts;
  private final JooptickIgniteStripe stripe;
  private final Env env;

  @Inject
  JooptickIgniteBot(
      Ktdb ktdb,
      WallClock clock,
      GcpAuth auth,
      JooptickHttpClient jooptick,
      AttemptStateMachine stateMachine,
      Shutdown shutdown,
      EventBus bus,
      JooptickIgniteEmail email,
      JooptickIgniteAlerts alerts,
      JooptickIgniteStripe stripe,
      Env env) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.auth = auth;
    this.jooptick = jooptick;
    this.stateMachine = stateMachine;
    this.shutdown = shutdown;
    this.bus = bus;
    this.email = email;
    this.alerts = alerts;
    this.stripe = stripe;
    this.env = env;
    mutator = Threads.newSingleThreadScheduledExecutor("import-attempt-state-mutation-loop");
    requestPollExecutor = Threads.newSingleThreadScheduledExecutor("import-request-poll");
    autoRefreshExecutor = Threads.newSingleThreadScheduledExecutor("import-auto-refresh");
    needsAttention = new LinkedBlockingDeque<>();
  }

  public void start() {
    bus.register(this);
    mutator.submit(this::runStateMachineForeverSafely);
    requestPollExecutor.scheduleWithFixedDelay(
        this::pollForNewKooptianRequestsSafely, 0, 1, TimeUnit.SECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::pollForImpsNeedingRefreshSafely, 0, 30, TimeUnit.SECONDS);
    autoRefreshExecutor.scheduleWithFixedDelay(
        this::pollForAttemptsNeedingCleanupSafely, 0, 29, TimeUnit.SECONDS);
    auth.init();
    jooptick.init();
    email.start();
    alerts.start();
    stripe.start();
    logger.atInfo().log("started Jooptick Ignite");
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
    logger.atInfo().log("init is complete; will now service requests");
    while (true) {
      try {
        ImpAttempt.Request request = needsAttention.take();
        try {
          boolean shouldPutBack = stateMachine.step(request);
          if (shouldPutBack) {
            logger.atInfo().log("enqueuing attempt for further attention");
            needsAttention.add(request);
          }
        } catch (Exception e) {
          logger.atSevere().withCause(e).log("failed to iterate; pausing for 10s: %s", request);
          // This wait is the exception, not the rule. It's not a busy-wait problem.
          //noinspection BusyWait
          Thread.sleep(Duration.ofSeconds(10).toMillis());
        }
      } catch (InterruptedException e) {
        logger.atInfo().log("attempt state mutation loop exiting due to interrupt");
        Thread.currentThread().interrupt();
        break;
      }
    }
  }

  private void pollForImpsNeedingRefreshSafely() {
    try {
      pollForImpsNeedingRefresh();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error enqueuing auto-refreshes");
    }
  }

  private void pollForNewKooptianRequestsSafely() {
    try {
      pollForNewKooptianRequests();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling for new Kooptian requests, waiting 15s");
      Threads.sleepInterruptibly(Duration.ofSeconds(15));
    }
  }

  private void pollForAttemptsNeedingCleanupSafely() {
    try {
      pollForAttemptsNeedingCleanup();
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("error polling for attempts needing cleanup");
    }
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
                            d ->
                                clock
                                    .rightNow()
                                    .isAfter(
                                        attempt.request().origin().isIgnite()
                                            ? d.plusSeconds(1)
                                            : d.plusSeconds(120)))
                        .orElse(false))
            .map(ImpAttempt::request)
            .collect(toImmutableSet());
    if (inNeedOfCleanup.isEmpty()) {
      logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log("no imp attempts are due for clean-up");
    }
    inNeedOfCleanup.forEach(
        request -> {
          logger.atInfo().log("enqueuing request because it is due for clean-up: %s", request);
          needsAttention.add(request);
        });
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
      logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("pretending no imps need a refresh");
      return;
    }
    Instant nHoursAgo = clock.ago(Duration.ofSeconds(Flags.REFRESH_INTERVAL_SEC.get()));
    ImmutableList<ImpSpecAndState> imps = ktdb.getImpsTerminatedBefore(nHoursAgo);
    if (imps.isEmpty()) {
      logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("no imps need a refresh right now");
      return;
    }
    ImmutableSet<Kooptian> kooptiansWithAttempts =
        ktdb.getImpAttempts().stream().map(a -> a.request().kooptian()).collect(toImmutableSet());
    imps.stream()
        .map(ImpSpecAndState::request)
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

  private void pollForNewKooptianRequests() {
    if (!ready) {
      Threads.sleepInterruptibly(Duration.ofSeconds(3));
      if (!ready) {
        logger.atInfo().atMostEvery(2, TimeUnit.MINUTES).log("waiting for init to complete");
        return;
      }
    }
    ktdb.getImpAttempts().stream()
        .filter(a -> a.request().origin().isKooptian())
        .filter(
            a ->
                a.state().whenAckedByIgnite().isEmpty()
                    || (a.state()
                            .deadline()
                            .map(d -> clock.rightNow().isAfter(d.plusSeconds(1)))
                            .orElseThrow()
                        && a.state().whenEnded().isEmpty()))
        .forEach(
            a -> {
              if (a.state().whenAckedByIgnite().isEmpty()) {
                logger.atInfo().log("enqueuing new attempt for attention: %s", a.request());
              } else {
                logger.atWarning().log("enqueuing stalled attempt for attention: %s", a.request());
              }
              needsAttention.add(a.request());
            });
  }

  @Subscribe
  void onNeedsAttention(AttemptNeedsAttention event) {
    logger.atInfo().log("enqueuing attempt for attention ASAP: %s", event.request());
    // this happens when there's in-memory knowledge that hasn't yet hit the database. top priority.
    needsAttention.addFirst(event.request());
  }

  public void stop() {
    requestPollExecutor.shutdownNow();
    autoRefreshExecutor.shutdownNow();
    mutator.shutdownNow();
  }
}
