package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import org.jdbi.v3.core.mapper.Nested;

/** A Stripe Checkout session. More specifically, our db-backed and immutable version of that. */
@RecordBuilder
public record StripeSignUp(
    @Nested Kooptian kooptian,
    String stripeId,
    Instant whenCreated,
    Instant whenExpired,
    String checkoutUrl) {

  public boolean isStillLiveAsOf(Instant instant) {
    return whenExpired.isAfter(instant);
  }
}
