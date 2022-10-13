package com.kooptick.jooptick.fooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.worthworth.scaffold.common.http.server.HttpServerConfig;

public final class FooptickHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(PdfHttp http, StripeWebhookHttp stripe) {
    return new HttpServerConfig(ImmutableSet.of(http, stripe));
  }
}
