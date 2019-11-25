package com.bosworth.michael.bootstrap;

import com.bosworth.michael.common.Env;
import com.bosworth.michael.common.EnvModule;
import com.bosworth.michael.common.id.IdModule;
import com.bosworth.michael.common.jdbi.JdbiModule;
import com.bosworth.michael.common.json.JsonModule;
import com.bosworth.michael.common.random.RandomModule;
import com.bosworth.michael.common.time.TimeModule;
import com.bosworth.michael.service.echo.EchoServiceModule;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.Iterables;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.google.inject.Module;
import javax.annotation.concurrent.GuardedBy;

/**
 * A dependency injection utility for creating a singleton {@link Injector} that can construct the
 * service and all of its components.
 */
public final class Modules {
  private static final Object INJECTOR_LOCK = new Object();

  @GuardedBy("INJECTOR_LOCK")
  private static volatile Injector injector;

  private Modules() {}

  /**
   * Returns an injector that can construct the service and all types on which service construction
   * depends.<br>
   * <br>
   * The injector is a singleton, i.e., it is always the case that {@code Modules.injector() ==
   * Modules.injector()}, provided that there is only one {@link Modules} class per JVM (which there
   * should be).
   */
  public static Injector injector(Env env) {
    if (injector == null) {
      synchronized (INJECTOR_LOCK) {
        if (injector == null) {
          injector = Guice.createInjector(modules(env));
        }
      }
    }
    return injector;
  }

  private static Iterable<Module> modules(Env env) {
    return Iterables.concat(getCommonModules(env), getHttpModules(), getBusinessModules());
  }

  private static ImmutableList<Module> getBusinessModules() {
    return ImmutableList.of(new EchoServiceModule());
  }

  private static ImmutableList<Module> getHttpModules() {
    return ImmutableList.of(new BootstrapModule());
  }

  private static ImmutableList<Module> getCommonModules(Env env) {
    return ImmutableList.of(
        new EnvModule(env),
        new JsonModule(),
        new TimeModule(),
        new IdModule(),
        new RandomModule(),
        new JdbiModule());
  }
}
