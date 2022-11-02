package com.kooptick.jooptick.entity.stripe;

public sealed interface StripeStateUpdate permits StripeSubscriptionFromPoll, StripeEventFromDb {}
