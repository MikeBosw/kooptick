package com.kooptick.jooptick.ignite;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Maps;
import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.ignite.Entities.AttemptNeedsAttention;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.ktdb.Ktdb.DbOfKooptian;
import com.worthworth.scaffold.common.time.WallClock;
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
final class AttemptStateMachine {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Ktdb ktdb;
  private final WallClock clock;
  private final AtomicBoolean resetStarted = new AtomicBoolean();
  private final AttemptIgnition ignition;
  private final EventBus bus;
  private final ConcurrentMap<ImportAttempt.Request, Outcome> outcomeByRequest;
  private volatile boolean resetComplete;
  private final AtomicReference<Thread> ownerThread;

  @Inject
  AttemptStateMachine(Ktdb ktdb, WallClock clock, AttemptIgnition ignition, EventBus bus) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.ignition = ignition;
    this.bus = bus;
    outcomeByRequest = Maps.newConcurrentMap();
    ownerThread = new AtomicReference<>();
  }

  private static ImportState getImportState(DbOfKooptian db, ImportAttempt.Request request) {
    return db.getImportStateHostfully(request.credentialsHostfully().orElseThrow()).orElseThrow();
  }

  /** This happens before anything else. It must be called exactly once, prior to {@link #step}. */
  void reset() {
    checkState(resetStarted.compareAndSet(false, true), "reset already underway or completed");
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
        logger.atInfo().log("waiting %s to clean up stale imports and import attempts", waitTime);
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
                logger.atInfo().log("marking overdue import attempt as failed: %s", attempt);
                ImportAttempt.Update update =
                    new ImportAttempt.Update(
                        attempt,
                        attempt
                            .state()
                            .withNewAck(clock.rightNow(), clock.rightNow().plusSeconds(1))
                            .withRejection(clock.rightNow(), "The import did not succeed."));
                ktdb.of(update.from().request().kooptian()).updateAttemptState(update);
              }
            });
    ktdb.getUnderwayImports()
        .forEach(
            i -> {
              logger.atInfo().log("marking overdue import as terminated: %s", i);
              ktdb.of(i.request().kooptian())
                  .updateImport(i.state().withTerminalFailure("timed out", clock.rightNow()));
            });
    logger.atInfo().log("clean-up is complete; ready to service requests");
    resetComplete = true;
  }

  /**
   * Returns whether this request should be re-enqueued immediately for further work.
   *
   * <p>Precondition: by the time this method has been called, {@link #reset} must have been called.
   */
  public boolean step(ImportAttempt.Request request) {
    checkState(resetComplete, "need to run reset first");
    if (!ownerThread.compareAndSet(null, Thread.currentThread())) {
      checkState(ownerThread.get() == Thread.currentThread(), "got called by more than 1 thread!");
    }
    return ktdb.withWriteLock(request.kooptian()).run(db -> step(db, request));
  }

  private boolean step(DbOfKooptian db, ImportAttempt.Request request) {
    ImportState importState = getImportState(db, request);
    NeedAndAttempt needAndAttempt = getNeed(request, importState);
    Need need = needAndAttempt.need();
    Optional<ImportAttempt> attempt = needAndAttempt.attempt();
    return switch (need) {
          case NONE -> Work.NO_WORK_RIGHT_NOW;
          case INSERTION -> create(db, request);
          case REMOVAL -> remove(db, attempt.orElseThrow());
          case INITIATION, RESURRECTION -> ignite(db, attempt.orElseThrow());
          case MARK_OF_RESURRECTION_READINESS -> markResurrectionReady(db, attempt.orElseThrow());
          case MARK_OF_FAILURE -> markFailure(db, attempt.orElseThrow());
          case MARK_OF_SUCCESS -> markSuccess(db, attempt.orElseThrow());
        }
        == Work.DO_MORE_WORK_ASAP;
  }

  private NeedAndAttempt getNeed(ImportAttempt.Request request, ImportState importState) {
    Optional<ImportAttempt> attemptMaybe = ktdb.getImportAttempt(request.requestId());
    if (attemptMaybe.isEmpty()) {
      return new NeedAndAttempt(Need.INSERTION, Optional.empty());
    }
    return new NeedAndAttempt(getNeed(attemptMaybe.get(), importState), attemptMaybe);
  }

  private Need getNeed(ImportAttempt attempt, ImportState importState) {
    Outcome outcome = outcomeByRequest.remove(attempt.request());
    if (outcome != null) {
      switch (outcome) {
        case UNKNOWN:
          break;
        case PARTIAL:
          return Need.MARK_OF_RESURRECTION_READINESS;
        case FAILURE:
          return Need.MARK_OF_FAILURE;
        case SUCCESS:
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
    if (attempt.state().whenEnded().isEmpty()) {
      Optional<Instant> deadline = attempt.state().deadline();
      if (clock.rightNow().isAfter(deadline.orElseThrow().plusSeconds(1))) {
        logger.atSevere().log("seems an attempt died half-way through: %s", attempt);
        if (attempt.request().origin() == ImportAttempt.Origin.KOOPTIAN) {
          if (importState
              .lastImportTermination()
              .map(i -> i.isAfter(attempt.state().whenRequested()))
              .orElse(false)) {
            // source of confusion: note that ImportState != Attempt.State
            if (importState.successness() == ImportSuccess.SUCCESS) {
              // this could happen if an internal network outage caused the HTTP request to fail,
              // but the attempt kept on going and ultimately succeeded.
              logger.atInfo().log(
                  "will mark successful an attempt that seemed to die half-way through... yet "
                      + "succeeded (network outage?): %s",
                  attempt);
              return Need.MARK_OF_SUCCESS;
            }
          }
          logger.atInfo().log(
              "will mark for resurrection a Kooptian attempt that suffered an outage: %s", attempt);
          return Need.MARK_OF_RESURRECTION_READINESS;
        } else {
          logger.atInfo().log("will remove JooptickIgnite attempt: %s", attempt);
          // this has much the same effect as resurrection except that there will be up to 30s delay
          // while we wait for the refresh auto-scheduling loop to detect an out-of-date import that
          // lacks an underway attempt.
          return Need.REMOVAL;
        }
      }
      // this import is presumably still running; if not (outage), we'll know after the deadline.
      logger.atInfo().log("will ignore attempt; it is underway or suffered an outage: %s", attempt);
      return Need.NONE;
    }
    if (attempt.request().origin() == ImportAttempt.Origin.IGNITE) {
      logger.atInfo().log("will remove terminated JooptickIgnite attempt: %s", attempt);
      return Need.REMOVAL;
    } else {
      // the frontend cleans up its own attempts.
      logger.atInfo().log("will ignore terminated Kooptian attempt; fe will prune: %s", attempt);
      return Need.NONE;
    }
  }

  private Work markResurrectionReady(DbOfKooptian db, ImportAttempt attempt) {
    // we don't resurrect individual attempts that succeeded. we delete them and create new ones.
    checkState(!attempt.state().didSucceed(), "can't mark resurrection-ready if already succeeded");
    db.updateAttemptState(
        attempt.update(s -> s.withWhenEnded(clock.rightNow()).withNeedsResurrection()));
    return Work.DO_MORE_WORK_ASAP;
  }

  private Work create(DbOfKooptian db, ImportAttempt.Request request) {
    return db.insertAttemptRequestUnlessPresent(request)
        ? Work.DO_MORE_WORK_ASAP
        : Work.NO_WORK_RIGHT_NOW;
  }

  private Work ignite(DbOfKooptian db, ImportAttempt attempt) {
    ImportAttempt.Update update =
        attempt.update(
            s ->
                s.withNewAck(
                    clock.rightNow(),
                    clock.rightNow().plusSeconds(Flags.ATTEMPT_TIMEOUT_SEC.get())));
    ImportAttempt updated = db.updateAttemptState(update);
    ignition.launchJooptick(
        attempt.request(), updated.state().deadline().orElseThrow(), this::onResult);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private void onResult(ImportAttempt.Request request, Optional<ImportAttempt.Result> result) {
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

  private Outcome inferOutcome(Optional<ImportAttempt.Result> resultMaybe) {
    if (resultMaybe.isEmpty()) {
      return Outcome.UNKNOWN;
    }
    ImportAttempt.Result result = resultMaybe.get();
    if (result.status() == ImportAttempt.Status.MORE_TO_DO) {
      return Outcome.PARTIAL;
    } else if (result.success().isPresent()) {
      ImportSuccess successness = result.success().get();
      if (successness == ImportSuccess.NON_SUCCESS) {
        return Outcome.FAILURE;
      } else {
        return Outcome.SUCCESS;
      }
    }
    throw new IllegalStateException("unrecognized result state: %s".formatted(resultMaybe));
  }

  private Work remove(DbOfKooptian db, ImportAttempt attempt) {
    db.deleteAttemptIfPresent(attempt);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private Work markFailure(DbOfKooptian db, ImportAttempt attempt) {
    ImportAttempt.Update update = attempt.update(s -> s.withFailure(clock.rightNow()));
    db.updateAttemptState(update);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private Work markSuccess(DbOfKooptian db, ImportAttempt attempt) {
    ImportAttempt.Update update = attempt.update(s -> s.withSuccess(clock.rightNow()));
    db.updateAttemptState(update);
    return Work.NO_WORK_RIGHT_NOW;
  }

  private enum Need {
    NONE,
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

  private record NeedAndAttempt(Need need, Optional<ImportAttempt> attempt) {
    private NeedAndAttempt {
      checkArgument((need == Need.INSERTION) == attempt.isEmpty());
    }
  }
}
