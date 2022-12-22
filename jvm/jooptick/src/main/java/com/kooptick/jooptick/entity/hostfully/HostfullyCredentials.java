package com.kooptick.jooptick.entity.hostfully;

import java.util.Optional;
import java.util.UUID;

/**
 * When {@link #agencyUuid} is absent, represents the API key of a Premium or Gold account. When
 * {@link #agencyUuid} is present, represents the API key of our Hostfully integration alongside the
 * UUID of the agency of a Hostfully user who has enabled integration with Kooptick.
 */
public record HostfullyCredentials(String apiKey, Optional<UUID> agencyUuid) {
  public HostfullyCredentials(String apiKey) {
    this(apiKey, Optional.empty());
  }

  @Override
  public String toString() {
    return "HostfullyCredentials[hash(apiKey)=%s]".formatted(apiKey.hashCode());
  }
}
