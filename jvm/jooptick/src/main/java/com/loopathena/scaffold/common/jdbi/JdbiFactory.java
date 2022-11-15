package com.loopathena.scaffold.common.jdbi;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.base.Strings;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.flags.Var;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.p6spy.engine.spy.P6SpyOptions;
import java.sql.Types;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.argument.AbstractArgumentFactory;
import org.jdbi.v3.core.argument.Argument;
import org.jdbi.v3.core.argument.ObjectArgument;
import org.jdbi.v3.core.config.ConfigRegistry;
import org.jdbi.v3.core.mapper.reflect.internal.PojoTypes;
import org.jdbi.v3.gson2.Gson2Config;
import org.jdbi.v3.gson2.Gson2Plugin;
import org.jdbi.v3.postgres.PostgresPlugin;
import org.jdbi.v3.sqlobject.SqlObjectPlugin;

@Singleton
public final class JdbiFactory {
  private static final FluentLogger logger = forEnclosingClass();

  private static final Var<Boolean> useP6Spy = Flags.env("p6spy").value(false);
  private final Gson gson;
  private final JdbiBindableRecords records;
  private final Env env;

  @Inject
  JdbiFactory(Gson gson, JdbiBindableRecords records, Env env) {
    this.gson = gson;
    this.records = records;
    this.env = env;
  }

  private static int getDefaultPort(Env env) {
    return switch (env) {
      case TEST -> 5428;
      case DEV, PROD -> 5432;
    };
  }

  public Jdbi create(JdbiCredentials credentials) {
    int port =
        Optional.ofNullable(Strings.emptyToNull(System.getenv("KTDB_PORT")))
            .map(Integer::parseInt)
            .orElse(getDefaultPort(env));
    logger.atInfo().log("P6Spy appender: %s", P6SpyOptions.getActiveInstance().getAppender());
    String url =
        "jdbc:%s://%s:%d/%s?reWriteBatchedInserts=true"
            .formatted(
                useP6Spy.get() ? "p6spy:postgresql" : "postgresql",
                credentials.host(),
                port,
                credentials.db());
    Jdbi jdbi;
    logger.atInfo().log("connecting to %s", url);
    jdbi = Jdbi.create(url, credentials.user(), credentials.pass());
    jdbi.installPlugin(new Gson2Plugin());
    jdbi.installPlugin(new PostgresPlugin());
    jdbi.installPlugin(new SqlObjectPlugin());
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
}
