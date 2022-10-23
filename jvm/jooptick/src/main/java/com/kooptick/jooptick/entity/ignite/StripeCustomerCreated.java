package com.kooptick.jooptick.entity.ignite;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;

/** An internally generated event indicating that a Stripe customer now exists for this Kooptian. */
public record StripeCustomerCreated(Kooptian kooptian, StripeCustomer customer)
    implements IgniteInProcessEvent {}
