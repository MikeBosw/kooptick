package com.kooptick.jooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.kooptick.jooptick.endpoint.fooptick.PdfHttp;
import com.worthworth.scaffold.common.http.server.HttpServerConfig;

public final class FooptickHttpModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(PdfHttp http) {
    return new HttpServerConfig(ImmutableSet.of(http));
  }
}
