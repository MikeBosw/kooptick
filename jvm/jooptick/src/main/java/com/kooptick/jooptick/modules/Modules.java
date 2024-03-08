package com.kooptick.jooptick.modules;

import com.google.common.collect.ImmutableList;
import com.google.inject.Injector;
import com.google.inject.Module;
import com.kooptick.jooptick.alert.AlertModule;
import com.kooptick.jooptick.demo.HostfullyDemoModule;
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
import com.kooptick.jooptick.pubsub.PubSubModule;
import com.kooptick.jooptick.service.echo.EchoServiceModule;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

public final class Modules {
  @FlagInfo(name = "use_cached_hostfully_responses", help = "use cached Hostfully responses")
  private static final Flag<Boolean> USE_SIMULATED_HOSTFULLY = Flagz.valueOf(false);

  private Modules() {}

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
            : new HostfullyClientModule(),
        new HostfullyDemoModule(),
        new PubSubModule());
  }

  public static Injector injector(Env env, App app) {
    return com.loopathena.scaffold.bootstrap.Modules.injector(
        env, app, getBusinessModules(env, app));
  }
}
