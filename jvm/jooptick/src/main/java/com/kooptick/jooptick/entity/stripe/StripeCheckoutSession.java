package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import java.util.UUID;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record StripeCheckoutSession(
    @Nested Kooptian kooptian,
    UUID id,
    String stripeId,
    Instant whenCreated,
    Instant whenExpired,
    String checkoutUrl) {}
