package com.kooptick.jooptick.ignite.stripe;

import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;

/**
 * ETL service that interprets recently inserted Stripe events and updates the appropriate rows in
 * kooptian_subscription or stripe_checkout_session accordingly.
 */
public class StripeEventEtl {
  public void start() {
    throw new UnsupportedOperationException("TODO");
  }

  public void addWork(StripeEventFromDb event) {
    throw new UnsupportedOperationException("TODO");
  }
}
