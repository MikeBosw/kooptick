package com.kooptick.jooptick.ignite.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.worthworth.scaffold.common.http.server.HttpServerConfig;
import com.worthworth.scaffold.endpoint.echo.EchoHttp;

public class JooptickIgniteHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, JooptickIgniteAwakenHttp awaken) {
    return new HttpServerConfig(ImmutableSet.of(echo, awaken));
  }
}
