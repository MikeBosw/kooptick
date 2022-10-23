package com.kooptick.jooptick.entity.ignite;

import java.util.UUID;

public record KtgStripeEventInserted(UUID id) implements KtgTriggeredEvent {}
