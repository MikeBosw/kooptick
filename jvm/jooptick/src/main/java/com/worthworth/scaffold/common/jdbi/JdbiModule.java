package com.worthworth.scaffold.common.jdbi;

import com.google.common.base.Strings;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.jdbi.v3.core.Jdbi;

public final class JdbiModule extends AbstractModule {
  @FlagInfo(name = "db", altName = "database", help = "the name of the database")
  private static final Flag<String> DB_DATABASE = Flagz.valueOf("kooptick");

  @FlagInfo(name = "db_user", altName = "database_user", help = "the database user")
  private static final Flag<String> DB_USER = Flagz.valueOf("postgres");

  private static final String DB_PASS = Strings.nullToEmpty(System.getenv("DB_PASS"));

  @FlagInfo(name = "db_host", altName = "database_host", help = "the database host")
  private static final Flag<String> DB_HOST = Flagz.valueOf("ktdb");

  @Provides
  @Singleton
  Jdbi provideJdbi(JdbiFactory factory) {
    return factory.create(
        JdbiCredentialsBuilder.builder()
            .db(DB_DATABASE.get())
            .host(DB_HOST.get())
            .user(DB_USER.get())
            .pass(DB_PASS)
            .build());
  }
}
