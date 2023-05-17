package com.kooptick.jooptick.hostfully;

import com.google.gson.JsonElement;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import io.soabase.recordbuilder.core.RecordBuilder;

public interface HostfullyHttp {
  JsonElement get(String uri, HostfullyCredentials credentials, Options options)
      throws InterruptedException;

  @RecordBuilder
  record Options(boolean failFast) {
    public static final Options DEFAULT = new Options(false);
  }
}
