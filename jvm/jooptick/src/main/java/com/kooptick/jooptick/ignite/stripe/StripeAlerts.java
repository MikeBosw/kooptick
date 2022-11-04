package com.kooptick.jooptick.ignite.stripe;

import com.loopathena.scaffold.common.alert.entity.AlertKey;

public final class StripeAlerts {
  public static final AlertKey DUPLICATE_STRIPE_CUSTOMERS =
      AlertKey.of("duplicate customer(s) exist in Stripe for single Kooptian");
  public static final AlertKey DUPLICATE_SUBSCRIPTIONS =
      AlertKey.of("multiple active paid subscriptions for same Kooptian");

  private StripeAlerts() {}
}
