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
    ImportRefreshRequest request, ImportRefreshState state, ImmutableList<Instant> acks) {
  public record ImportRefreshRequest(
      ImportRefreshRequestId requestId,
      Kooptian kooptian,
      Vendor vendor,
      Optional<HostfullyCredentials> credentialsHostfully) {}

  public record ImportRefreshState(
      Instant whenRequested,
      Optional<Instant> whenAcked,
      Optional<Instant> whenEnded,
      boolean didSucceed,
      Optional<String> rejectionRemark) {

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
  }

  public record ImportRefreshUpdate(ImportRefresh from, ImportRefreshState to) {
    public ImmutableList<Instant> addingAnAck(Duration maxHistoryLength, Instant now) {
      return Stream.concat(
              from.acks().stream().filter(t -> t.isAfter(now.minus(maxHistoryLength))),
              Stream.of(now))
          .collect(toImmutableList());
    }
  }
}
