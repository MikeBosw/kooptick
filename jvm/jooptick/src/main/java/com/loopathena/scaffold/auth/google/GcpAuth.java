package com.loopathena.scaffold.auth.google;

import static com.google.common.base.Preconditions.checkState;

import com.google.auth.oauth2.GoogleCredentials;
import com.loopathena.scaffold.common.Env;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.annotation.Nullable;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class GcpAuth {
  private static final String METADATA_SERVICE_URL =
      "http://metadata/computeMetadata/v1/instance/service-accounts/default/identity?audience=";
  private final AtomicBoolean initialized = new AtomicBoolean();
  private final Env env;
  private final HttpClient http;
  @Nullable private volatile GoogleCredentials credentials;

  @Inject
  GcpAuth(Env env, HttpClient http) {
    this.env = env;
    this.http = http;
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
      throw new IllegalStateException("Google credentials could not be loaded", e);
    }
    this.credentials = credentials;
  }

  public HttpRequest.Builder withAuthHeader(URI uri, HttpRequest.Builder request)
      throws IOException, InterruptedException {
    init();
    if (credentials == null) {
      return request;
    }
    HttpResponse<String> tokenResponse =
        http.send(
            HttpRequest.newBuilder(URI.create(METADATA_SERVICE_URL + uri.toString()))
                .header("Metadata-Flavor", "Google")
                .build(),
            HttpResponse.BodyHandlers.ofString());
    if (tokenResponse.statusCode() >= 400) {
      throw new IOException(
          "got HTTP %s trying to retrieve auth token: %s"
              .formatted(tokenResponse.statusCode(), tokenResponse.body()));
    }
    String jwt = tokenResponse.body().strip();
    return request.header("Authorization", "Bearer " + jwt);
  }

  /**
   * Returns the {@link GoogleCredentials} provided by the application environment.
   *
   * @throws IllegalStateException if no credentials are available
   */
  public GoogleCredentials credentials() {
    init();
    checkState(credentials != null, "no Google credentials found in environment");
    return credentials;
  }
}
