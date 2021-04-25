package com.worthworth.scaffold.bootstrap;

import com.google.inject.Singleton;
import java.net.URI;
import javax.inject.Inject;
import javax.inject.Provider;
import org.glassfish.grizzly.http.server.HttpServer;
import org.glassfish.jersey.grizzly2.httpserver.GrizzlyHttpServerFactory;

@Singleton
final class HttpServerProviderImpl implements Provider<HttpServer> {
  private static final int PORT = Integer.parseInt(System.getenv().getOrDefault("PORT", "8181"));

  @SuppressWarnings("HttpUrlsUsage")
  private static final URI API_URI = URI.create("http://0.0.0.0:%s/api/v1".formatted(PORT));

  private final JerseyConfig jersey;

  @Inject
  HttpServerProviderImpl(JerseyConfig jersey) {
    this.jersey = jersey;
  }

  @Override
  public HttpServer get() {
    // Create an HTTP server, scanning all packages for REST services.
    return GrizzlyHttpServerFactory.createHttpServer(API_URI, jersey, false);
  }
}
