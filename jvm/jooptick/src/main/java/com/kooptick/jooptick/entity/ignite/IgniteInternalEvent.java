package com.kooptick.jooptick.entity.ignite;

/** An event sent in-process from JooptickIgnite to itself. */
public sealed interface IgniteInternalEvent permits StripeCustomerCreated {}
