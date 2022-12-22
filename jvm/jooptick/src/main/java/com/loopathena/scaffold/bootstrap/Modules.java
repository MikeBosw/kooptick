package com.loopathena.scaffold.bootstrap;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Iterables;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Guice;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.kooptick.jooptick.alert.AlertModule;
import com.kooptick.jooptick.auth.AuthModule;
import com.kooptick.jooptick.endpoint.NoHttpModule;
import com.kooptick.jooptick.fooptick.endpoint.FooptickChattyEndpointModule;
import com.kooptick.jooptick.fooptick.endpoint.FooptickHookedEndpointModule;
import com.kooptick.jooptick.hostfully.HostfullyClientModule;
import com.kooptick.jooptick.hostfully.HostfullyClientSimulatedModule;
import com.kooptick.jooptick.hostfully.HostfullyIntegrationModule;
import com.kooptick.jooptick.ignite.email.EmailConfigModule;
import com.kooptick.jooptick.ignite.endpoint.JooptickIgniteEndpointModule;
import com.kooptick.jooptick.imp.ImpModule;
import com.kooptick.jooptick.imp.endpoint.JooptickImpEndpointModule;
import com.kooptick.jooptick.ktdb.KtdbModule;
import com.kooptick.jooptick.service.echo.EchoServiceModule;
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
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

/**
 * A dependency injection utility for creating a singleton {@link Injector} that can construct the
 * service and all of its components.
 */
public final class Modules {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Object INJECTOR_LOCK = new Object();

  @FlagInfo(name = "use_cached_hostfully_responses", help = "use cached Hostfully responses")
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
        AppEnvVarz.setApp(app);
        try {
          injector = Guice.createInjector(modules(env, app, customModules));
        } catch (Exception e) {
          logger.atSevere().log("Guice bindings are invalid");
          throw e;
        }
      }
    }
    return injector;
  }

  private static Iterable<Module> modules(Env env, App app, Module... customModules) {
    return Iterables.concat(
        getCommonModules(env, app), getBusinessModules(env, app), Arrays.asList(customModules));
  }

  private static ImmutableList<Module> getBusinessModules(Env env, App app) {
    if (USE_SIMULATED_HOSTFULLY.get() && (env != Env.TEST && env != Env.DEV)) {
      throw new IllegalStateException("cannot use simulated Hostfully in " + env);
    }
    Module endpointModule =
        switch (app) {
          case FOOPTICK_CHATTY -> new FooptickChattyEndpointModule();
          case FOOPTICK_HOOKED -> new FooptickHookedEndpointModule();
          case JOOPTICK_IGNITE -> new JooptickIgniteEndpointModule();
          case JOOPTICK_IMP -> new JooptickImpEndpointModule();
          default -> new NoHttpModule();
        };
    return ImmutableList.of(
        new EchoServiceModule(),
        new ImpModule(),
        new AlertModule(),
        new HostfullyIntegrationModule(),
        new EmailConfigModule(),
        new KtdbModule(),
        endpointModule,
        USE_SIMULATED_HOSTFULLY.get()
            ? new HostfullyClientSimulatedModule()
            : new HostfullyClientModule());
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
