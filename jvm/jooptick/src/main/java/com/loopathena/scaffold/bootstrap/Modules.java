package com.loopathena.scaffold.bootstrap;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Iterables;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.kooptick.jooptick.auth.AuthModule;
import com.loopathena.scaffold.auth.key.KeychainModule;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvModule;
import com.loopathena.scaffold.common.AppEnvVarz;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.bus.EventBusModule;
import com.loopathena.scaffold.common.email.EmailModule;
import com.loopathena.scaffold.common.http.HttpModule;
import com.loopathena.scaffold.common.id.IdModule;
import com.loopathena.scaffold.common.jdbi.JdbiModule;
import com.loopathena.scaffold.common.json.JsonModule;
import com.loopathena.scaffold.common.random.RandomModule;
import com.loopathena.scaffold.common.thread.ThreadModule;
import com.loopathena.scaffold.common.time.TimeModule;
import java.util.Arrays;
import javax.annotation.concurrent.GuardedBy;

/**
 * A dependency injection utility for creating a singleton {@link Injector} that can construct the
 * service and all of its components.
 */
public final class Modules {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Object INJECTOR_LOCK = new Object();

  @GuardedBy("INJECTOR_LOCK")
  private static volatile Injector injector;

  private Modules() {}

  /**
   * Returns an injector that can construct the service and all types on which service construction
   * depends.<br>
   * <br>
   * The injector is a singleton, i.e., it is always the case that {@code
   * com.kooptick.jooptick.modules.JooptickModules.injector() ==
   * com.kooptick.jooptick.modules.JooptickModules.injector()}, provided that there is only one
   * {@link Modules} class per JVM (which there should be).
   */
  public static Injector injector(
      Env env, App app, ImmutableList<Module> business, Module... custom) {
    if (injector == null) {
      synchronized (INJECTOR_LOCK) {
        if (injector != null) {
          return injector;
        }
        AppEnvVarz.setApp(app);
        try {
          injector = Guice.createInjector(modules(env, app, business, custom));
        } catch (Exception e) {
          logger.atSevere().log("Guice bindings are invalid: %s", e.getMessage());
          throw e;
        }
      }
    }
    return injector;
  }

  private static Iterable<Module> modules(
      Env env, App app, ImmutableList<Module> business, Module... extra) {
    return Iterables.concat(getCommonModules(env, app), business, Arrays.asList(extra));
  }

  private static ImmutableList<Module> getCommonModules(Env env, App app) {
    return ImmutableList.of(
        new AppEnvModule(env, app),
        new JsonModule(),
        new TimeModule(),
        new IdModule(),
        new RandomModule(),
        new JdbiModule(),
        new KeychainModule(),
        new BootstrapModule(),
        new AuthModule(),
        new HttpModule(),
        new ThreadModule(),
        new EventBusModule(),
        new EmailModule());
  }
}
