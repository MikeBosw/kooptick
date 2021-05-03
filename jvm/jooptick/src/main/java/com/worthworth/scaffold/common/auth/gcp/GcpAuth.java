package com.worthworth.scaffold.common.auth.gcp;

import static com.google.api.client.util.Preconditions.checkState;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.auth.oauth2.IdTokenCredentials;
import com.google.auth.oauth2.IdTokenProvider;
import com.worthworth.scaffold.common.Env;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpRequest;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.annotation.Nullable;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class GcpAuth {
  private final AtomicBoolean initialized = new AtomicBoolean();
  @Nullable private volatile GoogleCredentials credentials;
  private final Env env;

  @Inject
  GcpAuth(Env env) {
    this.env = env;
  }

  /** Idempotent. */
  public void init() {
    if (env != Env.PROD) {
      return;
    }
    if (!initialized.compareAndSet(false, true)) {
      return;
    }
    GoogleCredentials credentials;
    try {
      credentials = GoogleCredentials.getApplicationDefault();
    } catch (IOException e) {
      throw new RuntimeException("Google credentials could not be loaded", e);
    }
    this.credentials = credentials;
  }

  /**
   * Drop this into an HTTP header, {@code Authorization}, with value {@code "Bearer " + token}.
   *
   * @throws IllegalStateException if {@link #init) has not been called
   */
  public Optional<String> getBearerToken(String url) {
    try {
      checkState(initialized.get(), "must call init() first");
      if (credentials == null) {
        return Optional.empty();
      }
      IdTokenCredentials tokenCredentials =
          IdTokenCredentials.newBuilder()
              .setIdTokenProvider((IdTokenProvider) credentials)
              .setTargetAudience(url)
              .build();
      return Optional.of(tokenCredentials.refreshAccessToken().getTokenValue());
    } catch (IOException e) {
      throw new RuntimeException(e);
    }
  }

  public HttpRequest.Builder withAuthHeader(URI uri, HttpRequest.Builder request) {
    return getBearerToken(uri.toString())
        .map(t -> request.header("Authentication", "Bearer " + t))
        .orElse(request);
  }
}
