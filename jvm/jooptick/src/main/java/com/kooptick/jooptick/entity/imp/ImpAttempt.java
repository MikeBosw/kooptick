package com.kooptick.jooptick.entity.imp;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.base.MoreObjects;
import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.HasId.ComparableById;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import java.time.Instant;
import java.time.temporal.TemporalAmount;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Stream;

public record ImpAttempt(
    Request request,
    State state,
    ImpSpec target,
    boolean isFirstTimeImp,
    ImmutableList<Instant> acks) {
  public enum Origin {
    KOOPTIAN,
    IGNITE;

    public boolean isIgnite() {
      return this == IGNITE;
    }

    public boolean isKooptian() {
      return this == KOOPTIAN;
    }
  }

  public record Request(
      RequestId requestId,
      Kooptian kooptian,
      Vendor vendor,
      Optional<HostfullyCredentials> credentialsHostfully,
      Origin origin) {
    @Override
    public String toString() {
      return MoreObjects.toStringHelper(this)
          .add("kooptian", kooptian)
          .add("origin", origin)
          .add("requestId", requestId)
          .toString();
    }
  }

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

  public record Result(Status status, ServiceProblem serviceProblem, Optional<ImpSuccess> success) {
    public Result {
      // if this attempt is in a non-terminal state, we can't have succeeded.
      checkArgument(status == Status.TERMINAL || success.orElse(null) != ImpSuccess.SUCCESS);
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

    private static final boolean NO_RESURRECTION = false;
    private static final boolean SUCCEEDED = true;
    private static final boolean FAILED = false;

    public State {
      checkArgument(!(whenAckedByIgnite.isEmpty() && whenEnded.isPresent()));
      checkArgument(!(whenAckedByIgnite.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(whenAckedByIgnite.isPresent() && deadline.isEmpty()));
      checkArgument(!(whenEnded.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(needsResurrection && didSucceed));
      checkArgument(!(needsResurrection && rejectionRemark.isPresent()));
    }

    public State withNewAck(Instant whenAcked, Instant deadline) {
      return new State(
          whenRequested,
          Optional.of(whenAcked),
          Optional.of(deadline),
          Optional.empty(),
          didSucceed,
          rejectionRemark,
          NO_RESURRECTION);
    }

    public State withWhenEnded(Instant whenEnded) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenEnded),
          didSucceed,
          rejectionRemark,
          NO_RESURRECTION);
    }

    public State withFailure(Instant whenEnded) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenEnded),
          FAILED,
          rejectionRemark,
          NO_RESURRECTION);
    }

    public State withSuccess(Instant whenEnded) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenEnded),
          SUCCEEDED,
          rejectionRemark,
          NO_RESURRECTION);
    }

    public State withRejection(Instant whenTerminated, String rejectionRemark) {
      return new State(
          whenRequested,
          whenAckedByIgnite,
          deadline,
          Optional.of(whenTerminated),
          didSucceed,
          Optional.of(rejectionRemark),
          NO_RESURRECTION);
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

  public record Update(ImpAttempt from, State to) {
    public Update {
      checkArgument(to.whenAckedByIgnite().isPresent());
      checkArgument(
          from.acks.stream().noneMatch(t -> t.isAfter(to.whenAckedByIgnite().orElseThrow())));
    }

    public ImmutableList<Instant> getAckHistory(TemporalAmount maxHistorySpan) {
      Instant now = to.whenAckedByIgnite().orElseThrow();
      return Stream.concat(
              from.acks().stream()
                  .filter(t -> t.isAfter(now.minus(maxHistorySpan)))
                  // what we're saying here is that we only want to count one ack per attempt. if
                  // we're updating an attempt's ack time, that's not a new ack, so take out the
                  // original ack time from the history. assumes each attempt's ack time is unique.
                  // if some tiny percentage of ack times somehow are the same, that's fine, though.
                  .filter(t -> !Optional.of(t).equals(from.state().whenAckedByIgnite())),
              Stream.of(now))
          .collect(toImmutableList());
    }
  }

  public record History(ImmutableList<Instant> acks) {}

  public Update update(Function<State, State> update) {
    return new Update(this, update.apply(this.state));
  }
}
