package com.kooptick.jooptick.entity.stripe;

import com.google.gson.JsonObject;
import com.kooptick.jooptick.entity.HasId;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

/** An event sent from Stripe to our webhook. */
@RecordBuilder
public record StripeEvent(
    UUID id,
    String stripeEventType,
    String stripeEventId,
    Instant stripeWhenCreated,
    Optional<String> stripeCustomerId,
    JsonObject blob)
    implements HasId.ComparableById<UUID, StripeEvent> {}
