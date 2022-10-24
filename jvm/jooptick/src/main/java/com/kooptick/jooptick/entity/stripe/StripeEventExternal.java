package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.HasId;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/** An event sent from Stripe to our webhook. */
@RecordBuilder
public record StripeEventExternal(
    UUID id,
    String stripeEventType,
    String stripeEventId,
    Optional<Instant> stripeWhenCreated,
    Optional<String> stripeCustomerId,
    ImmutableJsonObject blob)
    implements HasId.ComparableById<UUID, StripeEventExternal> {}
