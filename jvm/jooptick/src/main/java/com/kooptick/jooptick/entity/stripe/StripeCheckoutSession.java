package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.Kooptian;
import io.soabase.recordbuilder.core.RecordBuilder;
import java.time.Instant;
import org.jdbi.v3.core.mapper.Nested;

@RecordBuilder
public record StripeCheckoutSession(
    @Nested Kooptian kooptian,
    String stripeId,
    Instant whenCreated,
    Instant whenExpired,
    String checkoutUrl) {

  public boolean isStillLiveAsOf(Instant instant) {
    return whenExpired.isAfter(instant);
  }
}
