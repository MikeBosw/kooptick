package com.worthworth.scaffold.bootstrap;

import com.google.inject.AbstractModule;
import com.google.inject.Singleton;
import org.glassfish.grizzly.http.server.HttpServer;
import org.glassfish.jersey.server.ResourceConfig;

final class BootstrapModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(ResourceConfig.class).to(JerseyConfig.class);
    bind(HttpServer.class).toProvider(HttpServerProviderImpl.class).in(Singleton.class);
  }
}
