package com.kooptick.jooptick.common.jdbi;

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

  @FlagInfo(name = "db", altName = "database", help = "the name of the database")
  private static final Flag<String> DB_NAME = Flagz.valueOf("postgres");

  @FlagInfo(name = "db_user", altName = "database_user", help = "the database user")
  private static final Flag<String> DB_USER = Flagz.valueOf("postgres");

  @Provides
  @Singleton
  Jdbi provideJdbi(Gson gson, Env env) {
    int port;
    switch (env) {
      case TEST:
        port = 5428;
        break;
      case PROD:
        port = 5432;
        break;
      default:
        throw new IllegalArgumentException("unrecognized env: " + env);
    }
    String url = String.format("jdbc:postgresql://%s:%d/%s", DB_USER.get(), port, DB_NAME.get());
    Jdbi jdbi = Jdbi.create(url);
    jdbi.installPlugin(new Gson2Plugin());
    jdbi.installPlugin(new PostgresPlugin());
    jdbi.getConfig(Gson2Config.class).setGson(gson);
    return jdbi;
  }
}
