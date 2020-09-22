package com.kooptick.jooptick.common.jdbi;

import com.google.common.base.Strings;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.common.Env;
import java.util.Optional;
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

  @FlagInfo(name = "db_host", altName = "database_host", help = "the database host")
  private static final Flag<String> DB_HOST = Flagz.valueOf("ktdb");

  @Provides
  @Singleton
  Jdbi provideJdbi(Gson gson, Env env) {
    int port =
        Optional.ofNullable(Strings.emptyToNull(System.getenv("KTDB_PORT")))
            .map(Integer::parseInt)
            .orElse(getDefaultPort(env));
    String url =
        String.format(
            "jdbc:postgresql://%s:%d/%s?user=%s",
            DB_HOST.get(), port, DB_NAME.get(), DB_USER.get());
    // this log line code duplicates the url init code in case I someday add password to the url
    logger.atInfo().log(
        "connecting to jdbc:postgresql://%s:%d/%s?user=%s",
        DB_HOST.get(), port, DB_NAME.get(), DB_USER.get());
    Jdbi jdbi = Jdbi.create(url);
    jdbi.installPlugin(new Gson2Plugin());
    jdbi.installPlugin(new PostgresPlugin());
    jdbi.getConfig(Gson2Config.class).setGson(gson);
    return jdbi;
  }

  private static int getDefaultPort(Env env) {
    return switch (env) {
      case TEST -> 5428;
      case PROD -> 5432;
      default -> throw new IllegalArgumentException("unrecognized env: " + env);
    };
  }
}
