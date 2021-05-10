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

  public record Result(ImportStatus status, ImportSuccess success) {
    public Result {
      checkArgument(!(success == ImportSuccess.SUCCESS && status != ImportStatus.TERMINATED));
      checkArgument(status != ImportStatus.NOT_YET_STARTED);
    }
  }

  /** @param whenAcked when Jooptick Ignite instance has acked this request. */
  public record State(
      Instant whenRequested,
      Optional<Instant> whenAcked,
      Optional<Instant> whenEnded,
      boolean didSucceed,
      Optional<String> rejectionRemark) {

    public State(Instant whenRequested, Instant whenAcked) {
      this(
          whenRequested, Optional.ofNullable(whenAcked), Optional.empty(), false, Optional.empty());
    }

    public State {
      checkArgument(!(whenAcked.isEmpty() && whenEnded.isPresent()));
      checkArgument(!(whenAcked.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(whenEnded.isEmpty() && rejectionRemark.isPresent()));
    }

    public State withWhenAcked(Instant whenAcked) {
      return new State(
          whenRequested, Optional.of(whenAcked), whenEnded, didSucceed, rejectionRemark);
    }

    public State withWhenEnded(Instant whenEnded) {
      return new State(
          whenRequested, whenAcked, Optional.of(whenEnded), didSucceed, rejectionRemark);
    }

    public State withRejection(Instant whenTerminated, String rejectionRemark) {
      return new State(
          whenRequested,
          whenAcked,
          Optional.of(whenTerminated),
          didSucceed,
          Optional.of(rejectionRemark));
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
      checkArgument(to.whenAcked().isPresent());
      checkArgument(from.acks.stream().noneMatch(t -> t.isAfter(to.whenAcked().orElseThrow())));
    }

    public ImmutableList<Instant> getAckHistory(Duration maxHistorySpan) {
      Instant now = to.whenAcked().orElseThrow();
      return Stream.concat(
              from.acks().stream().filter(t -> t.isAfter(now.minus(maxHistorySpan))),
              Stream.of(now))
          .collect(toImmutableList());
    }
  }
}
