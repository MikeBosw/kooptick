package com.kooptick.jooptick.auth.key;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.inject.Singleton;
import java.security.Key;
import java.util.Optional;

@Singleton
class KeychainImpl implements Keychain {
  private static final String GOOGLE_TIME_ZONE_API_KEY_STR =
      System.getenv("GOOGLE_TIME_ZONE_API_KEY");

  @SuppressWarnings("OptionalUsedAsFieldOrParameterType")
  private static final Optional<PlainTextUtf8Key> GOOGLE_TIME_ZONE_API_KEY =
      Optional.ofNullable(GOOGLE_TIME_ZONE_API_KEY_STR).map(PlainTextUtf8Key::create);

  @Override
  public Key getKey(KeyUsage usage) {
    checkArgument(usage == KeyUsage.GOOGLE_TIME_ZONE_API, "unsupported key type: %s", usage);
    return GOOGLE_TIME_ZONE_API_KEY.orElseThrow();
  }
}
