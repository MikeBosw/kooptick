package com.kooptick.jooptick.fooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.loopathena.scaffold.common.http.server.HttpServerConfig;
import com.loopathena.scaffold.endpoint.echo.EchoHttp;

/**
 * This Fooptick instance receives requests directly from users and forwards them to that one free
 * service I found online for PDF generation. That's why it has network access - including network
 * access to the DB, unfortunately. It does <b>not</b> have DB <b>credentials</b>, though.
 */
public final class FooptickChattyEndpointModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, PdfEndpoint pdf) {
    /*
     * Depending on which Fooptick instance this is, either PdfHttp will be useless or
     * StripeWebhookHttp will be useless. PdfHttp because the internet is blocked, or
     * StripeWebhookHttp because the DB is unavailable and there's no webhook key.
     */
    return new HttpServerConfig(ImmutableSet.of(echo, pdf));
  }
}
