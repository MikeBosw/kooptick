package com.loopathena.scaffold.common.http;

import static java.util.stream.Collectors.toMap;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import java.net.URI;
import java.net.http.HttpRequest;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;

public final class Http {
  public static HttpRequest.Builder withBasicAuth(String username, String password) {
    String valueToEncode = username + ":" + password;
    return HttpRequest.newBuilder()
        .header(
            "Authorization",
            "Basic " + Base64.getEncoder().encodeToString(valueToEncode.getBytes()));
  }

  public record HttpRequestDetails(
      ImmutableMap<String, ImmutableList<String>> headers,
      URI uri,
      String method,
      Optional<Duration> timeout) {
    public static HttpRequestDetails from(HttpRequest request) {
      return new HttpRequestDetails(
          ImmutableMap.copyOf(
              request.headers().map().entrySet().stream()
                  .collect(toMap(Map.Entry::getKey, e -> ImmutableList.copyOf(e.getValue())))),
          request.uri(),
          request.method(),
          request.timeout());
    }
  }
}
