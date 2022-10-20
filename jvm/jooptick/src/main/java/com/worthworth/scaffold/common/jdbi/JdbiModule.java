package com.worthworth.scaffold.common.jdbi;

import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;

public final class JdbiModule extends AbstractModule {
  @Provides
  @Singleton
  Jdbi provideJdbi(JdbiFactory factory) {
    return factory.create(
        JdbiCredentialsBuilder.builder()
            .db(com.worthworth.scaffold.common.jdbi.Flagz.DB_DATABASE.get())
            .host(com.worthworth.scaffold.common.jdbi.Flagz.DB_HOST.get())
            .user(com.worthworth.scaffold.common.jdbi.Flagz.DB_USER.get())
            .pass(com.worthworth.scaffold.common.jdbi.Flagz.DB_PASS)
            .build());
  }
}
