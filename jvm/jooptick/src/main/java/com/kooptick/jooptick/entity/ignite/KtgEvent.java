package com.kooptick.jooptick.entity.ignite;

/** An event sent in-network by our Hasura service. */
public sealed interface KtgEvent permits KooptianCreated {}
