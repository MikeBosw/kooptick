package com.kooptick.jooptick.ignite.endpoint;

import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;

public record KtgStripeEventInserted(StripeEventFromDb event) implements KtgTriggeredEvent {}
