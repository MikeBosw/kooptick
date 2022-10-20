package com.kooptick.jooptick.entity.ignite;

/** An event sent internally by our Hasura service. */
public sealed interface KtgEvent permits KooptianCreated {}
