package com.kooptick.jooptick.entity.email;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.entity.Kooptian;
import java.time.Duration;
import java.time.Instant;
import java.util.stream.Stream;

public record KooptianEmailHistory(Kooptian kooptian, ImmutableList<Instant> acks) {
  public ImmutableList<Instant> getPartial(Instant now, Duration maxHistorySpan) {
    return Stream.concat(
            acks.stream().filter(t -> t.isAfter(now.minus(maxHistorySpan))), Stream.of(now))
        .collect(toImmutableList());
  }
}
