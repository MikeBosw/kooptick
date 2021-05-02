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

public record ImportRefresh(
    ImportRefreshRequest request,
    ImportRefreshState state,
    ImportRequest target,
    boolean isFirstTimeImport,
    ImmutableList<Instant> acks) {
  public record ImportRefreshRequest(
      ImportRefreshRequestId requestId,
      Kooptian kooptian,
      Vendor vendor,
      Optional<HostfullyCredentials> credentialsHostfully) {}

  /** @param whenAcked when Jooptick Ignite instance has acked this request. */
  public record ImportRefreshState(
      Instant whenRequested,
      Optional<Instant> whenAcked,
      Optional<Instant> whenEnded,
      boolean didSucceed,
      Optional<String> rejectionRemark) {

    public ImportRefreshState(Instant whenRequested, Instant whenAcked) {
      this(
          whenRequested, Optional.ofNullable(whenAcked), Optional.empty(), false, Optional.empty());
    }

    public ImportRefreshState {
      checkArgument(!(whenAcked.isEmpty() && whenEnded.isPresent()));
      checkArgument(!(whenAcked.isEmpty() && rejectionRemark.isPresent()));
      checkArgument(!(whenEnded.isEmpty() && rejectionRemark.isPresent()));
    }

    public ImportRefreshState withWhenAcked(Instant whenAcked) {
      return new ImportRefreshState(
          whenRequested, Optional.of(whenAcked), whenEnded, didSucceed, rejectionRemark);
    }

    public ImportRefreshState withWhenEnded(Instant whenEnded) {
      return new ImportRefreshState(
          whenRequested, whenAcked, Optional.of(whenEnded), didSucceed, rejectionRemark);
    }

    public ImportRefreshState withRejection(Instant whenTerminated, String rejectionRemark) {
      return new ImportRefreshState(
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

  public record ImportRefreshUpdate(ImportRefresh from, ImportRefreshState to) {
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
