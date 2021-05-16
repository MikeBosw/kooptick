package com.kooptick.jooptick.entity.integration;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.HasId.ComparableById;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Stream;

public record ImportAttempt(
    Request request,
    State state,
    ImportSpec target,
    boolean isFirstTimeImport,
    ImmutableList<Instant> acks) {
  public enum Origin {
    KOOPTIAN,
    IGNITE
  }

  public record Request(
      RequestId requestId,
      Kooptian kooptian,
      Vendor vendor,
      Optional<HostfullyCredentials> credentialsHostfully,
      Origin origin) {}

  public enum Status {
    NOT_STARTED,
    MORE_TO_DO,
    TERMINAL,
  }

  public enum ServiceProblem {
    NONE,
    TEMPORARILY_UNAVAILABLE,
    TIMEOUT_TOO_TIGHT,
    BUG,
  }

  public record Result(
      Status status, ServiceProblem serviceProblem, Optional<ImportSuccess> success) {
    public Result {
      // if this attempt is in a non-terminal state, we can't have succeeded.
      checkArgument(status == Status.TERMINAL || success.orElse(null) != ImportSuccess.SUCCESS);
    }
  }

  public record State(
      Instant whenRequested,
      Optional<Instant> whenAckedByIgnite,
      Optional<Instant> deadline,
      Optional<Instant> whenEnded,
      boolean didSucceed,
      Optional<String> rejectionRemark,
      boolean needsResurrection) {

    public State(Instant whenRequested, Optional<Instant> whenAcked, Optional<Instant> deadline) {
      this(whenRequested, whenAcked, deadline, Optional.empty(), false, Optional.empty(), false);
    }

    public State {
      checkArgument(!(whenAckedByIgnite.isEmpty() && whenEnded.isPresent()));
      checkArgument(!(whenAckedByIgnite.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(whenAckedByIgnite.isPresent() && deadline.isEmpty()));
      checkArgument(!(whenEnded.isEmpty() && rejectionRemark.isPresent()));
    }

    public State withWhenAcked(Instant whenAcked, Instant deadline) {
      return new State(
          whenRequested,
          Optional.of(whenAcked),
          Optional.of(deadline),
          whenEnded,
          didSucceed,
          rejectionRemark,
          false);
    }

    public State withWhenEnded(Instant whenEnded) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenEnded),
          didSucceed,
          rejectionRemark,
          false);
    }

    public State withRejection(Instant whenTerminated, String rejectionRemark) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenTerminated),
          didSucceed,
          Optional.of(rejectionRemark),
          false);
    }

    public State withNeedsResurrection() {
      return new State(
          whenRequested, whenAckedByIgnite, deadline, whenEnded, didSucceed, rejectionRemark, true);
    }
  }

  public record RequestId(UUID value) implements ComparableById<UUID, RequestId> {
    @Override
    public UUID id() {
      return value;
    }

    @Override
    public String toString() {
      return string();
    }
  }

  public record Update(ImportAttempt from, State to) {
    public Update {
      checkArgument(to.whenAckedByIgnite().isPresent());
      checkArgument(
          from.acks.stream().noneMatch(t -> t.isAfter(to.whenAckedByIgnite().orElseThrow())));
    }

    public ImmutableList<Instant> getAckHistory(Duration maxHistorySpan) {
      Instant now = to.whenAckedByIgnite().orElseThrow();
      return Stream.concat(
              from.acks().stream().filter(t -> t.isAfter(now.minus(maxHistorySpan))),
              Stream.of(now))
          .collect(toImmutableList());
    }
  }
}
