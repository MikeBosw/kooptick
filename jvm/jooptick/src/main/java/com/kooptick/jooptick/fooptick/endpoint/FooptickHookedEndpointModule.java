package com.kooptick.jooptick.fooptick.endpoint;

import com.google.common.collect.ImmutableSet;
import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.loopathena.scaffold.common.http.server.HttpServerConfig;
import com.loopathena.scaffold.endpoint.echo.EchoHttp;

/**
 * This Fooptick instance stores vendor-initiated (webhook) query data in the database. Eek.
 *
 * <p><br>
 * Hasura is secured by a team. Nginx is hardened all the time by all the humanz. My lil Fooptick
 * service is neither the one nor the other.
 *
 * <p><br>
 * So we want to address the possibility of an outsider compromising this Fooptick instance. To that
 * end, courtesy of the docker config, the webhook-y Fooptick instance <b>cannot directly access the
 * internet</b>. Two internal services are whitelisted:
 *
 * <ol>
 *   <li>So that inbound requests can reach this service, the public-facing nginx load-balancer.
 *       Hackers can already access this service without compromising Fooptick.
 *   <li>A proxy to the database. The db is not directly accessible, in other words. My motivation
 *       for proxying was to enforce some sort of rate limit. Postgres doesn't offer rate limiting.
 * </ol>
 *
 * <p>The environment is configured such that the DB credentials available to this instance permit a
 * narrowed range of capabilities. Data can be read from and written exclusively to tables
 * pertaining to the vendor data sent to us via webhooks.
 *
 * <p>Our hacker would nonetheless be able to access our secret webhook token(s) and could thus
 * potentially trick us into saving bogus data, validating subscriptions for Kooptians willy-nilly.
 * The secret webhook token is not the same as the secret API key, for Stripe at least.
 */
public final class FooptickHookedEndpointModule extends AbstractModule {
  @Provides
  HttpServerConfig provideConfig(EchoHttp echo, StripeWebhookEndpoint stripe) {
    /*
     * Depending on which Fooptick instance this is, either PdfHttp will be useless or
     * StripeWebhookHttp will be useless. PdfHttp because the internet is blocked, or
     * StripeWebhookHttp because the DB is unavailable and there's no webhook key.
     */
    return new HttpServerConfig(ImmutableSet.of(echo, stripe));
  }
}
