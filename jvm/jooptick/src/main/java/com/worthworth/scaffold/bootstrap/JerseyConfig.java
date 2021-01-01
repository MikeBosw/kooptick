package com.worthworth.scaffold.bootstrap;

import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.Kooptian;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import javax.inject.Inject;
import org.glassfish.hk2.api.ServiceLocator;
import org.glassfish.hk2.utilities.binding.AbstractBinder;
import org.glassfish.jersey.internal.inject.InjectionManager;
import org.glassfish.jersey.process.internal.RequestScoped;
import org.glassfish.jersey.server.ResourceConfig;
import org.glassfish.jersey.server.spi.Container;
import org.glassfish.jersey.server.spi.ContainerLifecycleListener;
import org.jvnet.hk2.guice.bridge.api.GuiceBridge;
import org.jvnet.hk2.guice.bridge.api.GuiceIntoHK2Bridge;

/**
 * Our configuration of Jersey. Configures Jersey to do the following three things.
 *
 * <ol>
 *   <li>Create a REST endpoint out of every RESTful resource.
 *   <li>Use our JSON [de]serialization tool of choice: Gson with AutoValue support.
 *   <li>Use our dependency injection tool of choice: Guice.
 * </ol>
 *
 * Effect #1 is Jersey's only purpose in our system. Effects #2 and #3 just serve to make Jersey
 * play nicely with our other library / framework choices.
 */
@Singleton
final class JerseyConfig extends ResourceConfig {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Inject
  JerseyConfig(
      Env env,
      App app,
      JerseyGsonAdapter jerseyGsonAdapter,
      CorsFilter corsFilter,
      UncaughtExceptionLogger exceptionLogger) {
    setUpRestEndpoints();
    setUpJsonSupport(jerseyGsonAdapter);
    setUpGuiceSupport(env, app);
    setUpAuth();
    setUpCors(corsFilter);
    register(exceptionLogger);
  }

  private void setUpAuth() {
    // TODO: register(AuthFilter.class);
    register(
        new AbstractBinder() {
          @Override
          protected void configure() {
            bindFactory(KooptianProvider.class).to(Kooptian.class).in(RequestScoped.class);
          }
        });
  }

  private void setUpCors(CorsFilter corsFilter) {
    register(corsFilter);
  }

  private void setUpRestEndpoints() {
    packages(true, getRootPackage());
  }

  private String getRootPackage() {
    String here = this.getClass().getPackageName();
    return here.substring(0, here.lastIndexOf('.'));
  }

  private void setUpJsonSupport(JerseyGsonAdapter jerseyGsonAdapter) {
    register(jerseyGsonAdapter);
  }

  private void setUpGuiceSupport(Env env, App app) {
    register(
        new ContainerLifecycleListener() {
          public void onStartup(Container container) {
            // Get Jersey's dependency injector.
            InjectionManager injectorJ = container.getApplicationHandler().getInjectionManager();
            // Get Jersey's dependency injector's dependency injector. Yes, Jersey apparently has
            // two levels of DI abstraction.
            ServiceLocator serviceLocator = injectorJ.getInstance(ServiceLocator.class);
            // Prepare the Guice-into-Jersey bridge.
            GuiceBridge.getGuiceBridge().initializeGuiceBridge(serviceLocator);
            // Get an instance of the (now prepared) Guice-into-Jersey bridge.
            GuiceIntoHK2Bridge bridge = injectorJ.getInstance(GuiceIntoHK2Bridge.class);
            // Get Guice's dependency injector.
            Injector injectorG = Modules.injector(env, app);
            // Use the Guice-into-Jersey bridge.
            bridge.bridgeGuiceInjector(injectorG);
          }

          public void onReload(Container container) {}

          public void onShutdown(Container container) {}
        });
  }
}
