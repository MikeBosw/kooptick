package com.kooptick.jooptick.integration.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.worthworth.scaffold.common.http.server.HttpServerConfig;
import com.worthworth.scaffold.endpoint.echo.EchoHttp;

public final class JooptickHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, JooptickHttp jooptick) {
    return new HttpServerConfig(ImmutableSet.of(echo, jooptick));
  }
}
