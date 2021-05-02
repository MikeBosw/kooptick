package com.kooptick.jooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.endpoint.jooptick.JooptickHttp;
import com.worthworth.scaffold.common.http.server.HttpServerConfig;
import com.worthworth.scaffold.endpoint.echo.EchoHttp;

public final class JooptickHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, JooptickHttp jooptick) {
    return new HttpServerConfig(ImmutableSet.of(echo, jooptick));
  }
}
