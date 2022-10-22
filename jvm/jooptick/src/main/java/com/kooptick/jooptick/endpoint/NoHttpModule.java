package com.kooptick.jooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.loopathena.scaffold.common.http.server.HttpServerConfig;

public final class NoHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig() {
    return new HttpServerConfig(ImmutableSet.of());
  }
}
