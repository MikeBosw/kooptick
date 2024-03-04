package com.kooptick.jooptick.ignite.imports;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Maps;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpAttempt.Request;
import com.kooptick.jooptick.entity.imp.ImpStateLite;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.ignite.imports.Entities.AttemptNeedsAttention;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.Ktdb.DbOfKooptian;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.time.WallClock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.Optional;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class ImportStateMachine {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;
  private final WallClock clock;
  private final ImportIgnition ignition;
  private final EventBus bus;
  private final ImportLimits limits;
  private final AlertSender alertSender;
  private final ConcurrentMap<Request, Outcome> outcomeByRequest = Maps.newConcurrentMap();
  private final AtomicReference<Thread> ownerThread = new AtomicReference<>();
  private final AtomicBoolean initStarted = new AtomicBoolean();
  private volatile boolean initComplete;

  @Inject
  ImportStateMachine(
      Ktdb ktdb,
      WallClock clock,
      ImportIgnition ignition,
      EventBus bus,
      ImportLimits limits,
      AlertSender alertSender) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.ignition = ignition;
    this.bus = bus;
    this.limits = limits;
    this.alertSender = alertSender;
  }

  private static ImpStateLite getImpStateLite(DbOfKooptian db, Request request) {
    return db.getImpStateHostfullyLite(request.credentialsHostfully().orElseThrow()).orElseThrow();
  }

  /** This happens before anything else. It must be called at least once, prior to {@link #step}. */
  void init() {
    if (!initStarted.compareAndSet(false, true)) {
      logger.atInfo().log(
          "init already started, not re-rerunning (calling thread=%s)",
          Thread.currentThread().getName());
      return;
    }
    ImmutableList<ImpAttempt> attempts = ktdb.getImpAttempts();
    Optional<Instant> maxDeadline =
        attempts.stream()
            .map(a -> a.state().deadline())
            .filter(Optional::isPresent)
            .map(Optional::get)
            .max(Comparator.naturalOrder());
    if (maxDeadline.isPresent()) {
      if (maxDeadline.get().isAfter(clock.rightNow())) {
        Duration waitTime = Duration.between(clock.rightNow(), maxDeadline.get().plusSeconds(3));
        logger.atInfo().log("waiting %s to clean up stale imports and import attempts", waitTime);
        try {
          Thread.sleep(waitTime.toMillis());
        } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
          throw new RuntimeException("interrupted when trying to clean up import state");
        }
      }
    }
    ktdb.getImpAttempts().stream()
        .filter(a -> a.request().kooptian().enabled())
        .filter(a -> a.state().whenEnded().isEmpty() || a.request().origin().isIgnite())
        .forEach(
            attempt -> {
              if (attempt.request().origin() == ImpAttempt.Origin.IGNITE) {
                // if needed, we will reschedule this almost immediately.
                logger.atInfo().log("deleting auto-scheduled import: %s", attempt);
                ktdb.of(attempt.request().kooptian()).deleteAttemptIfPresent(attempt);
              } else {
                logger.atInfo().log("marking overdue import attempt as failed: %s", attempt);
                ImpAttempt.Update update =
                    new ImpAttempt.Update(
                        attempt,
                        attempt
                            .state()
                            .withNewAck(clock.rightNow(), clock.rightNow().plusSeconds(1))
                            .withRejection(
                                clock.rightNow(),
                                "Sorry! There was a problem importing. Please try again."));
                ktdb.of(update.from().request().kooptian()).updateAttemptState(update);
              }
            });
    // now that we know all attempts have been terminated permanently or removed, we can safely mark
    // every import previously underway as having failed.
    ktdb.getUnderwayImps()
        .forEach(
            i -> {
              logger.atInfo().log("marking overdue import as terminated: %s", i.toShortString());
              ktdb.of(i.request().kooptian())
                  .updateImp(i.state().withTerminalFailure("timed out", clock.rightNow()));
            });
    initComplete = true;
  }

  /**
   * Returns whether this request should be re-enqueued immediately for further work.
   *
   * <p>Precondition: by the time this method has been called, {@link #init} must have been called.
   */
  public boolean step(Request request) {
    checkState(initComplete, "need to run reset first");
    if (!ownerThread.compareAndSet(null, Thread.currentThread())) {
      checkState(ownerThread.get() == Thread.currentThread(), "got called by more than 1 thread!");
    }
    return ktdb.withWriteLock(request.kooptian()).run(db -> step(db, request));
  }

  private boolean step(DbOfKooptian db, Request request) {
    logger.atInfo().log("iterating: fetching imp state for %s", request);
    Instant beforeGet = clock.rightNow();
    ImpStateLite impState = getImpStateLite(db, request);
    long secondsForGet = clock.since(beforeGet).toSeconds();
    NeedAndAttempt needAndAttempt = getNeed(request, impState);
    Need need = needAndAttempt.need();
    logger.atInfo().log(
        "iterating: need=%s (took %s seconds to get imp state) for %s",
        need.name(), secondsForGet, request);
    Optional<ImpAttempt> attempt = needAndAttempt.attempt();
    return switch (need) {
          case NONE -> Work.NO_WORK_RIGHT_NOW;
          case WAITLISTIFICATION -> putOnWaitlist(db, request);
          case INSERTION -> create(db, request);
          case REMOVAL -> remove(db, attempt.orElseThrow());
          case INITIATION, RESURRECTION -> igniteOrReject(db, attempt.orElseThrow());
          case MARK_OF_RESURRECTION_READINESS -> markResurrectionReady(db, attempt.orElseThrow());
          case MARK_OF_FAILURE -> markFailure(db, attempt.orElseThrow());
          case MARK_OF_SUCCESS -> markSuccess(db, attempt.orElseThrow());
        }
        == Work.DO_MORE_WORK_ASAP;
  }

  private Work putOnWaitlist(DbOfKooptian db, Request request) {
    db.setWaitlisted(request.kooptian(), true);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private NeedAndAttempt getNeed(Request request, ImpStateLite impState) {
    long activeImportKeys = ktdb.countActiveImportKeys();
    if (activeImportKeys > limits.maxActiveImportKeys()) {
      logger.atInfo().log(
          "waitlisting Kooptian, too many active import keys (%s/%s): %s",
          activeImportKeys, limits.maxActiveImportKeys(), request);
      Alert.builder()
          .severity(Alert.Severity.WARNING)
          .affecting(request.kooptian())
          .about("Waitlisting someone due to too many live import keys")
          .saying(
              "Waitlisting %s, active keys=%s, max=%s"
                  .formatted(request.kooptian(), activeImportKeys, limits.maxActiveImportKeys()))
          .send(alertSender);
      return new NeedAndAttempt(Need.WAITLISTIFICATION, Optional.empty());
    }
    long engagedKooptians = ktdb.countEngagedKooptians();
    if (engagedKooptians > limits.maxEngagedKooptians()) {
      logger.atInfo().log("waitlisting Kooptian, too many engaged kooptians: %s", request);
      Alert.builder()
          .severity(Alert.Severity.WARNING)
          .affecting(request.kooptian())
          .about("Waitlisting someone due to too many actively engaged kooptians")
          .saying(
              "Waitlisting %s, engaged kooptians=%s, max=%s"
                  .formatted(request.kooptian(), engagedKooptians, limits.maxEngagedKooptians()))
          .send(alertSender);
      return new NeedAndAttempt(Need.WAITLISTIFICATION, Optional.empty());
    }
    Optional<ImpAttempt> attemptMaybe = ktdb.getImpAttempt(request);
    if (attemptMaybe.isEmpty()) {
      if (request.origin().isKooptian()) {
        logger.atInfo().log("will ignore attempt because it was deleted by frontend: %s", request);
        return new NeedAndAttempt(Need.NONE, Optional.empty());
      }
      logger.atInfo().log("will create attempt: %s", request);
      return new NeedAndAttempt(Need.INSERTION, Optional.empty());
    }
    return new NeedAndAttempt(getNeed(attemptMaybe.get(), impState), attemptMaybe);
  }

  private Need getNeed(ImpAttempt attempt, ImpStateLite impState) {
    boolean secretlySuccessful = ImpAttempts.isSecretlySuccessful(attempt, impState);
    logger.atInfo().log(
        "attempt %s secret successfulness = %s", attempt.request().requestId(), secretlySuccessful);
    Outcome outcome = outcomeByRequest.remove(attempt.request());
    if (outcome != null) {
      switch (outcome) {
        case UNKNOWN:
          break;
        case PARTIAL:
          logger.atInfo().log("will mark attempt as ready for resurrection: %s", attempt);
          return Need.MARK_OF_RESURRECTION_READINESS;
        case FAILURE:
          if (attempt.request().origin().isKooptian()) {
            logger.atInfo().log("will mark attempt as failed: %s", attempt);
            return Need.MARK_OF_FAILURE;
          } else {
            logger.atInfo().log("will remove attempt: %s", attempt);
            return Need.REMOVAL;
          }
        case SUCCESS:
          logger.atInfo().log("will mark attempt as successful: %s", attempt);
          return Need.MARK_OF_SUCCESS;
      }
    }
    if (attempt.state().whenAckedByIgnite().isEmpty()) {
      logger.atInfo().log("will initiate attempt: %s", attempt);
      return Need.INITIATION;
    }
    if (attempt.state().needsResurrection()) {
      logger.atInfo().log("will resurrect attempt: %s", attempt);
      return Need.RESURRECTION;
    }
    if (attempt.request().origin() == ImpAttempt.Origin.KOOPTIAN) {
      if (ImpAttempts.isSecretlySuccessful(attempt, impState)) {
        // see comments on isSecretlySuccessful for an explanation of what this situation might mean
        logger.atInfo().log(
            "will mark successful an attempt that seemed to die half-way through... yet "
                + "succeeded (network outage?): %s",
            attempt);
        return Need.MARK_OF_SUCCESS;
      }
    }
    if (attempt.state().whenEnded().isEmpty()) {
      Optional<Instant> deadline = attempt.state().deadline();
      if (clock.rightNow().isAfter(deadline.orElseThrow().plusSeconds(1))) {
        logger.atSevere().log("seems an attempt died half-way through: %s", attempt);
        if (attempt.request().origin() == ImpAttempt.Origin.KOOPTIAN) {
          logger.atInfo().log(
              "will mark for resurrection a Kooptian attempt that suffered an outage: %s", attempt);
          return Need.MARK_OF_RESURRECTION_READINESS;
        } else {
          // whether the attempt was successful or unsuccessful, we just need to delete it.
          logger.atInfo().log("will remove JooptickIgnite attempt: %s", attempt);
          // this has much the same effect as resurrection except that there will be up to 30s delay
          // while we wait for the refresh auto-scheduling loop to detect an out-of-date import that
          // lacks an underway attempt.
          return Need.REMOVAL;
        }
      }
      // this import *may* still be running; if not (outage), we'll know after the deadline.
      // do not trust isSecretlySuccessful until the deadline has been met.
      logger.atInfo().log("will ignore attempt; it is (supposedly) underway: %s", attempt);
      return Need.NONE;
    }
    if (attempt.request().origin() == ImpAttempt.Origin.IGNITE) {
      logger.atInfo().log("will remove terminated JooptickIgnite attempt: %s", attempt);
      return Need.REMOVAL;
    } else {
      // the frontend cleans up its own attempts...
      if (clock.rightNow().isAfter(attempt.state().whenEnded().get().plusSeconds(120))) {
        // ...within 120 seconds. or else!
        logger.atInfo().log("will remove Kooptian attempt that frontend didn't prune: %s", attempt);
        return Need.REMOVAL;
      }
      logger.atInfo().log("will ignore terminated Kooptian attempt; fe will prune: %s", attempt);
      return Need.NONE;
    }
  }

  private Work markResurrectionReady(DbOfKooptian db, ImpAttempt attempt) {
    // we don't resurrect individual attempts that succeeded. we delete them and create new ones.
    checkState(!attempt.state().didSucceed(), "can't mark resurrection-ready if already succeeded");
    db.updateAttemptState(
        attempt.update(s -> s.withWhenEnded(clock.rightNow()).withNeedsResurrection()));
    return Work.DO_MORE_WORK_ASAP;
  }

  private Work create(DbOfKooptian db, Request request) {
    return db.insertAttemptRequestUnlessPresent(request)
        ? Work.DO_MORE_WORK_ASAP
        : Work.NO_WORK_RIGHT_NOW;
  }

  private Work igniteOrReject(DbOfKooptian db, ImpAttempt attempt) {
    ImportLimits.Rejection rejection = getRateLimitRejection(attempt);
    if (rejection.isPresent()) {
      logger.atInfo().log("will not start attempt because %s: %s", rejection.remarkLog(), attempt);
      Instant now = clock.rightNow();
      if (attempt.request().origin().isKooptian()) {
        // every ack contributes to the rate limit, which means this rejection does too. fine w me.
        db.updateAttemptState(
            attempt.update(s -> s.withNewAck(now, now).withRejection(now, rejection.remark())));
      } else {
        // does not contribute to the rate limit. since this attempt came from us, we prefer that.
        db.deleteAttemptIfPresent(attempt);
      }
      return Work.NO_WORK_RIGHT_NOW;
    }
    ImpAttempt.Update update =
        attempt.update(
            s ->
                s.withNewAck(
                    clock.rightNow(),
                    clock.rightNow().plusSeconds(ImportFlagz.ATTEMPT_TIMEOUT_SEC.get())));
    ImpAttempt updated = db.updateAttemptState(update);
    ignition.launchJooptick(
        attempt.request(), updated.state().deadline().orElseThrow(), this::onResult);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private ImportLimits.Rejection getRateLimitRejection(ImpAttempt attempt) {
    return limits.canAttempt(
        ktdb.getImpAttemptHistory(attempt.request().kooptian(), attempt.request().vendor()).acks());
  }

  private void onResult(Request request, Optional<ImpAttempt.Result> result) {
    Outcome outcome = inferOutcome(result);
    switch (outcome) {
      case UNKNOWN -> logger.atSevere().log("got no result (outage?) for: %s", request);
      case FAILURE -> logger.atSevere().log("got terminal failure of %s: %s", request, result);
      case PARTIAL -> logger.atInfo().log("got partial completion of: %s", request);
      case SUCCESS -> logger.atInfo().log("got complete completion of: %s", request);
      default -> throw new UnsupportedOperationException(
          "unrecognized response: %s for %s: %s".formatted(outcome, request, result));
    }
    Outcome prev = outcomeByRequest.put(request, outcome);
    if (prev != null) {
      logger.atSevere().log("unexpectedly found existing outcome of %s: %s", request, prev);
    }
    bus.post(new AttemptNeedsAttention(request));
  }

  private Outcome inferOutcome(Optional<ImpAttempt.Result> resultMaybe) {
    if (resultMaybe.isEmpty()) {
      return Outcome.UNKNOWN;
    }
    ImpAttempt.Result result = resultMaybe.get();
    if (result.status() == ImpAttempt.Status.MORE_TO_DO) {
      return Outcome.PARTIAL;
    } else if (result.success().isPresent()) {
      ImpSuccess successness = result.success().get();
      if (successness == ImpSuccess.NON_SUCCESS) {
        return Outcome.FAILURE;
      } else {
        return Outcome.SUCCESS;
      }
    }
    throw new IllegalStateException("unrecognized result state: %s".formatted(resultMaybe));
  }

  private Work remove(DbOfKooptian db, ImpAttempt attempt) {
    logger.atInfo().log("removing attempt from the db: %s", attempt);
    db.deleteAttemptIfPresent(attempt);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private Work markFailure(DbOfKooptian db, ImpAttempt attempt) {
    logger.atInfo().log("marking attempt as failed: %s", attempt);
    ImpAttempt.Update update = attempt.update(s -> s.withFailure(clock.rightNow()));
    db.updateAttemptState(update);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private Work markSuccess(DbOfKooptian db, ImpAttempt attempt) {
    logger.atInfo().log("marking attempt as successful: %s", attempt);
    ImpAttempt.Update update = attempt.update(s -> s.withSuccess(clock.rightNow()));
    db.updateAttemptState(update);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private enum Need {
    NONE,
    WAITLISTIFICATION,
    INSERTION,
    REMOVAL,
    RESURRECTION,
    INITIATION,
    MARK_OF_RESURRECTION_READINESS,
    MARK_OF_FAILURE,
    MARK_OF_SUCCESS,
  }

  private enum Work {
    DO_MORE_WORK_ASAP,
    NO_WORK_RIGHT_NOW,
  }

  private enum Outcome {
    SUCCESS,
    PARTIAL,
    FAILURE,
    UNKNOWN,
  }

  private record NeedAndAttempt(Need need, Optional<ImpAttempt> attempt) {
    private NeedAndAttempt {
      checkArgument(
          switch (need) {
            case INSERTION -> attempt.isEmpty(); // attempt must be empty for INSERTION
            case NONE -> true; // attempt can be either absent or present for NONE
            default -> attempt.isPresent(); // attempt must be present for anything else
          },
          "can't have need %s if attempt is %s",
          need,
          attempt.isPresent() ? "present" : "empty");
    }
  }
}
