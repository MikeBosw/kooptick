package com.kooptick.jooptick.entity.alert;

import com.google.common.annotations.VisibleForTesting;
import com.kooptick.jooptick.entity.KooptianOrNot;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.Json;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.JdbiConstructor;

@RecordBuilder
public record Event(
    UUID id,
    String topic,
    ImmutableJsonElement detail,
    Severity severity,
    Instant whenObserved,
    Optional<Instant> whenPersisted,
    Optional<Instant> whenReported,
    App service,
    boolean worthMentioningEvenIfBenign) {

  @JdbiConstructor
  public Event(
      UUID id,
      String topic,
      String detail,
      Integer severity,
      Instant whenObserved,
      Instant whenPersisted,
      Optional<Instant> whenReported,
      App service,
      boolean worthMentioningEvenIfBenign) {
    this(
        id,
        topic,
        Json.parseImmutable(detail),
        Severity.fromInt(severity)
            .orElseThrow(
                () -> new RuntimeException("severity was < 0 or > 3: %s".formatted(severity))),
        whenObserved,
        Optional.of(whenPersisted),
        whenReported,
        service,
        worthMentioningEvenIfBenign);
  }

  public Event withReported(Instant whenReported) {
    return new Event(
        id,
        topic,
        detail,
        severity,
        whenObserved,
        whenPersisted,
        Optional.of(whenReported),
        service,
        worthMentioningEvenIfBenign);
  }

  @VisibleForTesting
  public Event withPersisted(Instant whenPersisted) {
    return new Event(
        id,
        topic,
        detail,
        severity,
        whenObserved,
        Optional.of(whenPersisted),
        whenReported,
        service,
        worthMentioningEvenIfBenign);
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

    public static Severity from(Alert.Severity severity) {
      return switch (severity) {
        case CRITICAL -> Severity.CRITICAL;
        case ERROR -> Severity.ERROR;
        case WARNING -> Severity.WARNING;
        case BENIGN -> Severity.BENIGN;
      };
    }

    @Override
    public String toString() {
      return String.valueOf(asInt);
    }

    public boolean isBenign() {
      return this == BENIGN;
    }
  }

  /** The event id alone is enough, but it is convenient to have the Kooptian here. */
  public record Ref(KooptianOrNot kooptian, UUID eventId) {}
}
