package com.kooptick.jooptick.common.http;

import com.google.inject.AbstractModule;
import com.google.inject.Provides;
import com.google.inject.Singleton;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.common.http.testing.FakeHttpClient;
import java.net.http.HttpClient;

public class HttpModule extends AbstractModule {
  @Singleton
  @Provides
  HttpClient provideHttpClient(FakeHttpClient fake, Env env) {
    if (env == Env.TEST) {
      return fake;
    } else {
      return HttpClient.newBuilder().build();
    }
  }
}
