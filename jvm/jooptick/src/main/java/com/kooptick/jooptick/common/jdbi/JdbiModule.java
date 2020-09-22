package com.kooptick.jooptick.common.jdbi;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.common.Env;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.gson2.Gson2Config;
import org.jdbi.v3.gson2.Gson2Plugin;
import org.jdbi.v3.postgres.PostgresPlugin;

public final class JdbiModule extends AbstractModule {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(name = "db", altName = "database", help = "the name of the database")
  private static final Flag<String> DB_NAME = Flagz.valueOf("kooptick");

  @FlagInfo(name = "db_user", altName = "database_user", help = "the database user")
  private static final Flag<String> DB_USER = Flagz.valueOf("postgres");

  @Provides
  @Singleton
  Jdbi provideJdbi(Gson gson, Env env) {
    int port =
        switch (env) {
          case TEST -> 5428;
          case PROD -> 5432;
          default -> throw new IllegalArgumentException("unrecognized env: " + env);
        };
    String host =
        switch (env) {
          case TEST -> "localhost";
          case PROD -> "ktdb";
          default -> throw new IllegalArgumentException("unrecognized env: " + env);
        };
    String url =
        String.format(
            "jdbc:postgresql://%s:%d/%s?user=%s", host, port, DB_NAME.get(), DB_USER.get());
    logger.atInfo().log(
        "connecting to postgres at jdbc:postgresql://%s@%s:%d/%s",
        DB_USER.get(), host, port, DB_NAME.get());
    Jdbi jdbi = Jdbi.create(url);
    jdbi.installPlugin(new Gson2Plugin());
    jdbi.installPlugin(new PostgresPlugin());
    jdbi.getConfig(Gson2Config.class).setGson(gson);
    return jdbi;
  }
}
