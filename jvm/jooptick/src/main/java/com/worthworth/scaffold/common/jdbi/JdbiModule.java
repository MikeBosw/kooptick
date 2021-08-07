package com.worthworth.scaffold.common.jdbi;

import com.google.common.base.Strings;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.json.ImmutableJsonElement;
import java.sql.Types;
import java.util.Optional;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.argument.AbstractArgumentFactory;
import org.jdbi.v3.core.argument.Argument;
import org.jdbi.v3.core.argument.ObjectArgument;
import org.jdbi.v3.core.config.ConfigRegistry;
import org.jdbi.v3.core.mapper.reflect.internal.PojoTypes;
import org.jdbi.v3.gson2.Gson2Config;
import org.jdbi.v3.gson2.Gson2Plugin;
import org.jdbi.v3.postgres.PostgresPlugin;

public final class JdbiModule extends AbstractModule {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(name = "db", altName = "database", help = "the name of the database")
  private static final Flag<String> DB_DATABASE = Flagz.valueOf("kooptick");

  @FlagInfo(name = "db_user", altName = "database_user", help = "the database user")
  private static final Flag<String> DB_USER = Flagz.valueOf("postgres");

  private static final String DB_PASS = Strings.nullToEmpty(System.getenv("DB_PASS"));

  @FlagInfo(name = "db_host", altName = "database_host", help = "the database host")
  private static final Flag<String> DB_HOST = Flagz.valueOf("ktdb");

  @Provides
  @Singleton
  Jdbi provideJdbi(Gson gson, JdbiBindableRecords records, Env env) {
    int port =
        Optional.ofNullable(Strings.emptyToNull(System.getenv("KTDB_PORT")))
            .map(Integer::parseInt)
            .orElse(getDefaultPort(env));
    String url =
        "jdbc:postgresql://%s:%d/%s?reWriteBatchedInserts=true"
            .formatted(DB_HOST.get(), port, DB_DATABASE.get());
    logger.atInfo().log("connecting to %s", url);
    Jdbi jdbi = Jdbi.create(url, DB_USER.get(), DB_PASS);
    jdbi.installPlugin(new Gson2Plugin());
    jdbi.installPlugin(new PostgresPlugin());
    jdbi.getConfig(Gson2Config.class).setGson(gson);
    jdbi.registerArgument(
        new AbstractArgumentFactory<ImmutableJsonElement>(Types.JAVA_OBJECT) {
          @Override
          protected Argument build(ImmutableJsonElement value, ConfigRegistry config) {
            return ObjectArgument.of(value.toString());
          }
        });
    records
        .types()
        .forEach(t -> jdbi.getConfig(PojoTypes.class).register(t, RecordPropertiesFactory.of(t)));
    return jdbi;
  }

  private static int getDefaultPort(Env env) {
    return switch (env) {
      case TEST -> 5428;
      case DEV, PROD -> 5432;
    };
  }
}
