package com.loopathena.scaffold.auth.key;

import com.google.inject.Singleton;
import java.security.Key;
import java.util.Optional;

@Singleton
class KeychainImpl implements Keychain {
  @Override
  public Key getKey(KeyUsage usage) {
    String envVar = "%s_KEY".formatted(usage.name());
    return Optional.ofNullable(System.getenv(envVar))
        .map(PlainTextUtf8Key::create)
        .orElseThrow(() -> new NoSuchKeyException("%s not specified as env var".formatted(envVar)));
  }
}
