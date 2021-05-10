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
    ImportAttemptRequest request,
    ImportAttemptState state,
    ImportSpec target,
    boolean isFirstTimeImport,
    ImmutableList<Instant> acks) {
  public enum Origin {
    KOOPTIAN,
    IGNITE
  }

  public record ImportAttemptRequest(
      ImportRefreshRequestId requestId,
      Kooptian kooptian,
      Vendor vendor,
      Optional<HostfullyCredentials> credentialsHostfully,
      Origin origin) {}

  /** @param whenAcked when Jooptick Ignite instance has acked this request. */
  public record ImportAttemptState(
      Instant whenRequested,
      Optional<Instant> whenAcked,
      Optional<Instant> whenEnded,
      boolean didSucceed,
      Optional<String> rejectionRemark) {

    public ImportAttemptState(Instant whenRequested, Instant whenAcked) {
      this(
          whenRequested, Optional.ofNullable(whenAcked), Optional.empty(), false, Optional.empty());
    }

    public ImportAttemptState {
      checkArgument(!(whenAcked.isEmpty() && whenEnded.isPresent()));
      checkArgument(!(whenAcked.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(whenEnded.isEmpty() && rejectionRemark.isPresent()));
    }

    public ImportAttemptState withWhenAcked(Instant whenAcked) {
      return new ImportAttemptState(
          whenRequested, Optional.of(whenAcked), whenEnded, didSucceed, rejectionRemark);
    }

    public ImportAttemptState withWhenEnded(Instant whenEnded) {
      return new ImportAttemptState(
          whenRequested, whenAcked, Optional.of(whenEnded), didSucceed, rejectionRemark);
    }

    public ImportAttemptState withRejection(Instant whenTerminated, String rejectionRemark) {
      return new ImportAttemptState(
          whenRequested,
          whenAcked,
          Optional.of(whenTerminated),
          didSucceed,
          Optional.of(rejectionRemark));
    }
  }

  public record ImportRefreshRequestId(UUID value)
      implements ComparableById<UUID, ImportRefreshRequestId> {
    @Override
    public UUID id() {
      return value;
    }

    @Override
    public String toString() {
      return string();
    }
  }

  public record ImportRefreshUpdate(ImportAttempt from, ImportAttemptState to) {
    public ImportRefreshUpdate {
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
