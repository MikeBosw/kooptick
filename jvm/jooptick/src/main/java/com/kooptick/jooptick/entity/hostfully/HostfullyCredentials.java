package com.kooptick.jooptick.entity.hostfully;

public record HostfullyCredentials(String apiKey) {
  @Override
  public String toString() {
    return "HostfullyCredentials[hash(apiKey)=%s]".formatted(apiKey.hashCode());
  }
}
