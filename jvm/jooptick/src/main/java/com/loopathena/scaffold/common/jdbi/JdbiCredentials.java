package com.loopathena.scaffold.common.jdbi;

import io.soabase.recordbuilder.core.RecordBuilder;

@RecordBuilder
public record JdbiCredentials(String host, String db, String user, String pass) {}
