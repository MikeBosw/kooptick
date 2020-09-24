package com.kooptick.jooptick.auth.key;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.inject.Singleton;
import java.security.Key;

@Singleton
class KeychainImpl implements Keychain {
  private static final String GOOGLE_TIME_ZONE_API_KEY_STR =
      System.getenv("GOOGLE_TIME_ZONE_API_KEY");

  @Override
  public Key getKey(KeyUsage usage) {
    checkArgument(usage == KeyUsage.GOOGLE_TIME_ZONE_API, "unsupported key type: %s", usage);
    return (PlainTextUtf8Key) GOOGLE_TIME_ZONE_API_KEY_STR::getBytes;
  }
}
