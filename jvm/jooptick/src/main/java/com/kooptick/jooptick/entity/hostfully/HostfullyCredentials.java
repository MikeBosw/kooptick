package com.kooptick.jooptick.entity.hostfully;

import java.util.Optional;
import java.util.UUID;

/**
 * When {@link #agencyUuid} is absent, represents the API key of a Premium or Gold account. When
 * {@link #agencyUuid} is present, represents the API key of our Hostfully integration alongside the
 * UUID of the agency of a Hostfully user who has enabled integration with Kooptick.
 */
public record HostfullyCredentials(String partnerOrApiKey, Optional<UUID> agencyUuid) {
  HostfullyCredentials(String apiKey) {
    this(apiKey, Optional.empty());
  }

  public static HostfullyCredentials forTest(String apiKey) {
    return new HostfullyCredentials(apiKey);
  }

  /**
   * When a UUID is provided, the API key is just our (Kooptick's) Hostfully partner key. When a
   * UUID is not provided, the API key is the Kooptian's own Hostfully API key. See the class
   * comment, {@link HostfullyCredentials}, for more detail on this distinction.
   */
  public String uuidOrApiKey() {
    return agencyUuid.map(UUID::toString).orElse(partnerOrApiKey);
  }

  /**
   * Returns true if this represents the API key of our Hostfully integration alongside the UUID of
   * the agency of a Hostfully user who has enabled (or thinks they've enabled, or needs to enable,
   * or wants to enable) integration with Kooptick.
   */
  public boolean isUuidIntegration() {
    return agencyUuid.isPresent();
  }

  @Override
  public String toString() {
    if (agencyUuid.isPresent()) {
      return "HostfullyCredentials[%s, hash(partnerKey)=%s]"
          .formatted(agencyUuid.get(), partnerOrApiKey.hashCode());
    }
    return "HostfullyCredentials[hash(apiKey)=%s]".formatted(partnerOrApiKey.hashCode());
  }
}
