package com.kooptick.jooptick.entity;

import com.google.common.collect.ComparisonChain;
import java.time.Instant;
import java.util.UUID;

public record Booking(UUID id, Instant start, Instant end) implements Comparable<Booking> {
  @Override
  public int compareTo(Booking o) {
    return ComparisonChain.start().compare(this.start, o.start).result();
  }
}
