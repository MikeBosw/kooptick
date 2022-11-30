package com.kooptick.jooptick.entity;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ComparisonChain;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public record Booking(
    UUID id,
    Instant start,
    Instant end,
    @VisibleForTesting Optional<String> status,
    Optional<Integer> revenueCents)
    implements Comparable<Booking> {

  public Booking(
      UUID id, Instant start, Instant end, String status, Optional<Integer> revenueCents) {
    this(id, start, end, Optional.of(status), revenueCents);
  }

  @Override
  public int compareTo(Booking o) {
    return ComparisonChain.start().compare(this.start, o.start).result();
  }

  public Booking withRevenue(int revenue) {
    return new Booking(id, start, end, status, Optional.of(revenue));
  }
}
