package com.kooptick.jooptick.entity.stripe;

import com.kooptick.jooptick.entity.HasId;

public record StripeCustomer(String id) implements HasId.ComparableById<String, StripeCustomer> {}
