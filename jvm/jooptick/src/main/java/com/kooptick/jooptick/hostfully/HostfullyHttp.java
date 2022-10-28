package com.kooptick.jooptick.hostfully;

import com.google.gson.JsonElement;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.loopathena.scaffold.common.error.RateLimitException;

public interface HostfullyHttp {
  JsonElement get(String uri, HostfullyCredentials credentials)
      throws RateLimitException, InterruptedException;
}
