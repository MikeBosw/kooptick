package com.worthworth.scaffold.common.jdbi;

import io.soabase.recordbuilder.core.RecordBuilder;

@RecordBuilder
public record JdbiCredentials(String host, String db, String user, String pass) {}
