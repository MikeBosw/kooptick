package com.kooptick.jooptick.ignite.endpoint;

/** An event sent in-network by our Hasura service. */
public sealed interface KtgEvent
    permits KtgKooptianInserted, KtgStripeEventInserted, KtgSubscriptionUpserted {}
