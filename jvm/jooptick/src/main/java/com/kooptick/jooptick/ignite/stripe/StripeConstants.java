package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import java.math.BigDecimal;
import java.math.RoundingMode;

public final class StripeConstants {
  // We have two separate Stripe products because it's the only way to display separate descriptions
  // on the Checkout page that Stripe serves to Kooptians.
  static final String KOOPTICK_PRODUCT_ID_STARTER = "kooptick_starter_v000";
  static final String KOOPTICK_PRODUCT_ID_PRO = "kooptick_pro_v000";
  private static final StripeEntities.PriceSpec PRICE_STARTER = starterPrice();
  private static final StripeEntities.PriceSpec PRICE_PRO = proPrice();
  private static final String DESCRIPTION_STARTER = description(price(KubscriptionTier.STARTER));
  private static final String DESCRIPTION_PRO = description(price(KubscriptionTier.PRO));

  private StripeConstants() {}

  private static StripeEntities.PriceSpec starterPrice() {
    return PriceSpecBuilder.builder()
        .productId(StripeConstants.KOOPTICK_PRODUCT_ID_STARTER)
        .realtiesIncluded(25)
        .flatRateCents(75_00)
        .centsPerAdditional(6_00)
        .priceName("Starter")
        .build();
  }

  private static StripeEntities.PriceSpec proPrice() {
    return PriceSpecBuilder.builder()
        .productId(StripeConstants.KOOPTICK_PRODUCT_ID_PRO)
        .realtiesIncluded(50)
        .flatRateCents(150_00)
        .centsPerAdditional(4_00)
        .priceName("Pro")
        .build();
  }

  private static String description(StripeEntities.PriceSpec price) {
    return ("Includes up to %s properties per month, "
            + "then $%s per additional property. "
            + "Unlimited bookings and invoices.")
        .formatted(
            price.realtiesIncluded(),
            BigDecimal.valueOf(price.centsPerAdditional())
                .divide(BigDecimal.valueOf(100), RoundingMode.HALF_UP)
                .toString());
  }

  public static String productId(KubscriptionTier tier) {
    return switch (tier) {
      case STARTER -> KOOPTICK_PRODUCT_ID_STARTER;
      case PRO -> KOOPTICK_PRODUCT_ID_PRO;
    };
  }

  public static StripeEntities.PriceSpec price(KubscriptionTier tier) {
    return switch (tier) {
      case STARTER -> PRICE_STARTER;
      case PRO -> PRICE_PRO;
    };
  }

  public static String description(KubscriptionTier tier) {
    return switch (tier) {
      case STARTER -> DESCRIPTION_STARTER;
      case PRO -> DESCRIPTION_PRO;
    };
  }
}
