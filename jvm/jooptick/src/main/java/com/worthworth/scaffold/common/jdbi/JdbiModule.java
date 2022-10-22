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
            .db(JdbiFlagz.DB_DATABASE.get())
            .host(JdbiFlagz.DB_HOST.get())
            .user(JdbiFlagz.DB_USER.get())
            .pass(JdbiFlagz.DB_PASS)
            .build());
  }
}
