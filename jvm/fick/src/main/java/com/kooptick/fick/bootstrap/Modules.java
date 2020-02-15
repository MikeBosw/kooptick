package com.kooptick.fick.bootstrap;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Iterables;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.kooptick.fick.auth.AuthModule;
import com.kooptick.fick.auth.key.KeychainModule;
import com.kooptick.fick.common.Env;
import com.kooptick.fick.common.EnvModule;
import com.kooptick.fick.common.bus.EventBusModule;
import com.kooptick.fick.common.http.HttpModule;
import com.kooptick.fick.common.id.IdModule;
import com.kooptick.fick.common.jdbi.JdbiModule;
import com.kooptick.fick.common.json.JsonModule;
import com.kooptick.fick.common.random.RandomModule;
import com.kooptick.fick.common.thread.ThreadModule;
import com.kooptick.fick.common.time.TimeModule;
import com.kooptick.fick.hoom.HoomClientModule;
import com.kooptick.fick.hostfully.HostfullyClientModule;
import com.kooptick.fick.hostfully.HostfullyClientSimulatedModule;
import com.kooptick.fick.hostfully.HostfullyUnfuckerModule;
import com.kooptick.fick.scheduler.IntegrationSchedulerModule;
import com.kooptick.fick.service.echo.EchoServiceModule;
import com.kooptick.fick.service.importer.hostfully.HostfullyImporterModule;
import java.util.Arrays;
import javax.annotation.concurrent.GuardedBy;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

/**
 * A dependency injection utility for creating a singleton {@link Injector} that can construct the
 * service and all of its components.
 */
public final class Modules {
  private static final Object INJECTOR_LOCK = new Object();

  @FlagInfo(name = "use_simulated_hostfully", help = "use cached Hostfully responses")
  private static final Flag<Boolean> USE_SIMULATED_HOSTFULLY = Flagz.valueOf(false);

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
  public static Injector injector(Env env, Module... modules) {
    if (injector == null) {
      synchronized (INJECTOR_LOCK) {
        if (injector == null) {
          injector = Guice.createInjector(Iterables.concat(modules(env), Arrays.asList(modules)));
        }
      }
    }
    return injector;
  }

  private static Iterable<Module> modules(Env env) {
    return Iterables.concat(getCommonModules(env), getBusinessModules(env));
  }

  private static ImmutableList<Module> getBusinessModules(Env env) {
    if (USE_SIMULATED_HOSTFULLY.get() && (env != Env.TEST && env != Env.DEV)) {
      throw new IllegalStateException("cannot use simulated Hostfully in " + env);
    }
    return ImmutableList.of(
        new EchoServiceModule(),
        new HoomClientModule(),
        new HostfullyImporterModule(),
        new HostfullyUnfuckerModule(),
        new IntegrationSchedulerModule(),
        USE_SIMULATED_HOSTFULLY.get()
            ? new HostfullyClientSimulatedModule()
            : new HostfullyClientModule());
  }

  private static ImmutableList<Module> getCommonModules(Env env) {
    return ImmutableList.of(
        new EnvModule(env),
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
        new EventBusModule());
  }
}
