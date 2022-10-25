package com.kooptick.jooptick.ignite.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.loopathena.scaffold.common.http.server.HttpServerConfig;
import com.loopathena.scaffold.endpoint.echo.EchoHttp;

public class JooptickIgniteEndpointModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(
      EchoHttp echo,
      JooptickKtgEndpointKooptian kooptian,
      JooptickKtgEndpointStripe stripe,
      JooptickKtgEndpointSubscription subscription) {
    return new HttpServerConfig(ImmutableSet.of(echo, kooptian, stripe, subscription));
  }
}
