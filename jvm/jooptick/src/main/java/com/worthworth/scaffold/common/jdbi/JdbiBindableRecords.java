package com.worthworth.scaffold.common.jdbi;

import com.google.common.collect.ImmutableSet;

public record JdbiBindableRecords(ImmutableSet<Class<?>> types) {}
