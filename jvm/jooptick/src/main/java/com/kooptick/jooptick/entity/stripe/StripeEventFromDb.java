package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.ColumnName;

public record StripeEventFromDb(
    UUID id,
    String stripeEventType,
    String stripeEventId,
    Optional<Instant> stripeWhenCreated,
    Optional<String> stripeCustomerId,
    @ColumnName("json") ImmutableJsonObject blob,
    Long eventTrackingNumber,
    Instant whenPersisted)
    implements HasId.ComparableById<UUID, StripeEventExternal> {

  public StripeEventExternal toExternal() {
    return StripeEventExternalBuilder.builder()
        .id(id)
        .stripeEventType(stripeEventType)
        .stripeEventId(stripeEventId)
        .stripeWhenCreated(stripeWhenCreated)
        .stripeCustomerId(stripeCustomerId)
        .blob(blob)
        .build();
  }
}
