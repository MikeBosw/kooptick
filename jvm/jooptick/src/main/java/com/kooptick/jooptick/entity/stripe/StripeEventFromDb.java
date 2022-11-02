package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.mapper.reflect.ColumnName;

@RecordBuilder
public record StripeEventFromDb(
    UUID id,
    String stripeEventType,
    String stripeEventId,
    Optional<Instant> stripeWhenCreated,
    Optional<String> stripeCustomerId,
    @ColumnName("json") ImmutableJsonObject blob,
    Long eventTrackingNumber,
    Instant whenPersisted,
    StripeEtlStatus etlStatus,
    Optional<String> etlComment)
    implements HasId.ComparableById<UUID, StripeEventExternal>, StripeStateUpdate {

  public StripeEventFromDb(
      UUID id,
      String stripeEventType,
      String stripeEventId,
      Optional<Instant> stripeWhenCreated,
      Optional<String> stripeCustomerId,
      @ColumnName("json") ImmutableJsonObject blob,
      Long eventTrackingNumber,
      Instant whenPersisted,
      StripeEtlStatus etlStatus,
      Optional<String> etlComment) {
    this.id = id;
    this.stripeEventType = stripeEventType;
    this.stripeEventId = stripeEventId;
    this.stripeWhenCreated = stripeWhenCreated;
    this.stripeCustomerId = stripeCustomerId;
    this.blob = blob;
    this.eventTrackingNumber = eventTrackingNumber;
    this.whenPersisted = whenPersisted;
    this.etlStatus = etlStatus == null ? StripeEtlStatus.NOTHING_DONE : etlStatus;
    this.etlComment = etlComment;
  }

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
