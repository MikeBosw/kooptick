package com.kooptick.jooptick.imp.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.loopathena.scaffold.common.http.server.HttpServerConfig;
import com.loopathena.scaffold.endpoint.echo.EchoHttp;

public final class JooptickImpEndpointModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, JooptickEndpoint jooptick) {
    return new HttpServerConfig(ImmutableSet.of(echo, jooptick));
  }
}
