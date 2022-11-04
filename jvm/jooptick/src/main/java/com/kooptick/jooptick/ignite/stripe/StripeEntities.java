package com.kooptick.jooptick.ignite.stripe;

import io.soabase.recordbuilder.core.RecordBuilder;

public final class StripeEntities {
  private StripeEntities() {}

  @RecordBuilder
  public record PriceSpec(
      String priceName,
      String productId,
      int realtiesIncluded,
      int flatRateCents,
      int centsPerAdditional) {}
}
