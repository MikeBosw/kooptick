package com.kooptick.jooptick.entity.ignite;

import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;

public record KtgStripeEventInserted(StripeEventFromDb event) implements KtgTriggeredEvent {}
