package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import java.math.BigDecimal;
import java.math.RoundingMode;

public final class StripeConstants {
  // We have two separate Stripe products because it's the only way to display separate descriptions
  // on the Checkout page that Stripe serves to Kooptians.
  static final String KOOPTICK_PRODUCT_ID_BASIC = "kooptick_basic_v000";
  static final String KOOPTICK_PRODUCT_ID_STARTER = "kooptick_starter_v000";
  static final String KOOPTICK_PRODUCT_ID_PRO = "kooptick_pro_v000";

  private StripeConstants() {}

  public static String description(StripeEntities.PriceSpec price) {
    return ("Unlimited bookings and invoices. Includes up to %s properties per month, "
            + "then $%s per additional property.")
        .formatted(
            price.realtiesIncluded(),
            BigDecimal.valueOf(price.centsPerAdditional())
                .divide(BigDecimal.valueOf(100), RoundingMode.HALF_UP)
                .toString());
  }

  public static String productId(KubscriptionTier tier) {
    return switch (tier) {
      case BASIC -> KOOPTICK_PRODUCT_ID_BASIC;
      case STARTER -> KOOPTICK_PRODUCT_ID_STARTER;
      case PRO -> KOOPTICK_PRODUCT_ID_PRO;
    };
  }
}
