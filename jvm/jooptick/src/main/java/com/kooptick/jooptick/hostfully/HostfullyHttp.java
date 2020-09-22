package com.kooptick.jooptick.hostfully;

import com.google.gson.JsonElement;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;

public interface HostfullyHttp {
  JsonElement get(String uri, HostfullyCredentials credentials) throws HostfullyRateLimitException;
}
