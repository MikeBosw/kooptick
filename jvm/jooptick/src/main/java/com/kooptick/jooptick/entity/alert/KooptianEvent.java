package com.kooptick.jooptick.entity.alert;

import com.google.common.annotations.VisibleForTesting;
import com.kooptick.jooptick.entity.Kooptian;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.Json;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.JdbiConstructor;

public record KooptianEvent(
    UUID id,
    String topic,
    ImmutableJsonElement detail,
    Severity severity,
    Instant whenObserved,
    Optional<Instant> whenPersisted,
    Optional<Instant> whenReported) {

  @JdbiConstructor
  public KooptianEvent(
      UUID id,
      String topic,
      String detail,
      Integer severity,
      Instant whenObserved,
      Instant whenPersisted,
      Optional<Instant> whenReported) {
    this(
        id,
        topic,
        Json.parseImmutable(detail),
        Severity.fromInt(severity)
            .orElseThrow(
                () -> new RuntimeException("severity was < 0 or > 3: %s".formatted(severity))),
        whenObserved,
        Optional.of(whenPersisted),
        whenReported);
  }

  public KooptianEvent withReported(Instant whenReported) {
    return new KooptianEvent(
        id, topic, detail, severity, whenObserved, whenPersisted, Optional.of(whenReported));
  }

  @VisibleForTesting
  public KooptianEvent withPersisted(Instant whenPersisted) {
    return new KooptianEvent(
        id, topic, detail, severity, whenObserved, Optional.of(whenPersisted), whenReported);
  }

  public enum Severity {
    BENIGN(0),
    WARNING(1),
    ERROR(2),
    CRITICAL(3),
    ;

    public final int asInt;

    Severity(int severity) {
      this.asInt = severity;
    }

    public static Optional<Severity> fromInt(Integer severity) {
      return switch (severity) {
        case 0 -> Optional.of(BENIGN);
        case 1 -> Optional.of(WARNING);
        case 2 -> Optional.of(ERROR);
        case 3 -> Optional.of(CRITICAL);
        default -> Optional.empty();
      };
    }

    @Override
    public String toString() {
      return String.valueOf(asInt);
    }
  }

  /** The event id alone is enough, but it is convenient to have the Kooptian here. */
  public record Ref(Kooptian kooptian, UUID eventId) {}
}
