package com.kooptick.jooptick.ignite.stripe;

import com.worthworth.scaffold.common.alert.entity.AlertKey;

final class StripeAlerts {
  public static final AlertKey DUPLICATE_STRIPE_CUSTOMERS =
      AlertKey.of("duplicate customer(s) exist in Stripe for single Kooptian");

  private StripeAlerts() {}
}
