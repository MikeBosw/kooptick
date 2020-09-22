package com.kooptick.jooptick.hostfully;

import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyClient {
  private final HostfullyHttp http;

  @Inject
  HostfullyClient(HostfullyHttp http) {
    this.http = http;
  }
}
