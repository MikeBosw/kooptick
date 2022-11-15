package com.loopathena.scaffold.common.http.testing;

import com.google.inject.Singleton;
import java.io.IOException;
import java.net.Authenticator;
import java.net.CookieHandler;
import java.net.ProxySelector;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executor;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLParameters;

@Singleton
public class FakeHttpClient extends HttpClient {
  private final HttpClient impl;
  private volatile boolean broken;

  public FakeHttpClient() {
    impl = HttpClient.newHttpClient();
  }

  /** HTTP requests will fail. */
  public void upFuck() {
    broken = true;
  }

  /** HTTP requests will work. */
  public void unFuck() {
    broken = false;
  }

  @Override
  public Optional<CookieHandler> cookieHandler() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Optional<Duration> connectTimeout() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Redirect followRedirects() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Optional<ProxySelector> proxy() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public SSLContext sslContext() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public SSLParameters sslParameters() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Optional<Authenticator> authenticator() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Version version() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public Optional<Executor> executor() {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  @Override
  public <T> HttpResponse<T> send(
      HttpRequest request, HttpResponse.BodyHandler<T> responseBodyHandler)
      throws IOException, InterruptedException {
    if (broken) {
      throw new IOException("Failing an HTTP GET request because a test asked us to.");
    }
    return impl.send(request, responseBodyHandler);
  }

  @Override
  public <T> CompletableFuture<HttpResponse<T>> sendAsync(
      HttpRequest request, HttpResponse.BodyHandler<T> responseBodyHandler) {
    if (broken) {
      return CompletableFuture.failedFuture(
          new IOException("Failing an HTTP GET request because a test asked us to."));
    }
    return impl.sendAsync(request, responseBodyHandler);
  }

  @Override
  public <T> CompletableFuture<HttpResponse<T>> sendAsync(
      HttpRequest request,
      HttpResponse.BodyHandler<T> responseBodyHandler,
      HttpResponse.PushPromiseHandler<T> pushPromiseHandler) {
    if (broken) {
      return CompletableFuture.failedFuture(
          new IOException("Failing an HTTP GET request because a test asked us to."));
    }
    return impl.sendAsync(request, responseBodyHandler, pushPromiseHandler);
  }
}
