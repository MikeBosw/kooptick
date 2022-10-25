package com.kooptick.jooptick.ignite.endpoint;

import java.util.UUID;

public record KtgSubscriptionUpserted(UUID kooptianId) implements KtgTriggeredEvent {}
