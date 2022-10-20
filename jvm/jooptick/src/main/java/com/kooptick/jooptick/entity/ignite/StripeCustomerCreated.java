package com.kooptick.jooptick.entity.ignite;

import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;

public record StripeCustomerCreated(Kooptian kooptian, StripeCustomer customer)
    implements IgniteInternalEvent {}
