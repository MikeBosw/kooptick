package com.loopathena.scaffold.auth.key;

import com.google.inject.Singleton;
import java.security.Key;

@Singleton
class KeychainImpl implements Keychain {
  @Override
  public Key getKey(KeyUsage usage) {
    throw new IllegalArgumentException(String.format("Unrecognized KeyUsage: %s", usage));
  }
}
