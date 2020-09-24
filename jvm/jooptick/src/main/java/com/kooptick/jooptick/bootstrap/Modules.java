package com.kooptick.jooptick.bootstrap;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Iterables;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.kooptick.jooptick.auth.AuthModule;
import com.kooptick.jooptick.auth.key.KeychainModule;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.common.EnvModule;
import com.kooptick.jooptick.common.EnvVarz;
import com.kooptick.jooptick.common.bus.EventBusModule;
import com.kooptick.jooptick.common.http.HttpModule;
import com.kooptick.jooptick.common.id.IdModule;
import com.kooptick.jooptick.common.jdbi.JdbiModule;
import com.kooptick.jooptick.common.json.JsonModule;
import com.kooptick.jooptick.common.random.RandomModule;
import com.kooptick.jooptick.common.thread.ThreadModule;
import com.kooptick.jooptick.common.time.TimeModule;
import com.kooptick.jooptick.hostfully.HostfullyClientModule;
import com.kooptick.jooptick.hostfully.HostfullyClientSimulatedModule;
import com.kooptick.jooptick.hostfully.HostfullyIntegrationModule;
import com.kooptick.jooptick.integration.IntegrationModule;
import com.kooptick.jooptick.service.echo.EchoServiceModule;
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
  public static Injector injector(Env env, App app, Module... customModules) {
    if (injector == null) {
      synchronized (INJECTOR_LOCK) {
        if (injector != null) {
          return injector;
        }
        EnvVarz.setApp(app);
        injector = Guice.createInjector(modules(env, app, customModules));
      }
    }
    return injector;
  }

  private static Iterable<Module> modules(Env env, App app, Module... customModules) {
    return Iterables.concat(
        getCommonModules(env, app), getBusinessModules(env), Arrays.asList(customModules));
  }

  private static ImmutableList<Module> getBusinessModules(Env env) {
    if (USE_SIMULATED_HOSTFULLY.get() && (env != Env.TEST && env != Env.DEV)) {
      throw new IllegalStateException("cannot use simulated Hostfully in " + env);
    }
    return ImmutableList.of(
        new EchoServiceModule(),
        new IntegrationModule(),
        new HostfullyIntegrationModule(),
        USE_SIMULATED_HOSTFULLY.get()
            ? new HostfullyClientSimulatedModule()
            : new HostfullyClientModule());
  }

  private static ImmutableList<Module> getCommonModules(Env env, App app) {
    return ImmutableList.of(
        new EnvModule(env, app),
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
