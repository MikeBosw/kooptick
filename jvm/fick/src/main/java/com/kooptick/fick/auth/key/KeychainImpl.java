package com.kooptick.fick.auth.key;

import com.google.common.base.Strings;
import com.google.inject.Singleton;
import java.security.Key;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;

@Singleton
class KeychainImpl implements Keychain {
  private static final Object lock = new Object();
  private static volatile Key hoomJwtSigningKey = null;

  private static Key loadHoomJwtSigningKey() {
    String keyBase64 = Strings.nullToEmpty(System.getenv("HOOM_JWT_SIGNING_KEY")).trim();
    if (keyBase64.isEmpty()) {
      throw new IllegalStateException("expected env variable HOOM_JWT_SIGNING_KEY to be defined");
    }
    byte[] key = Base64.getDecoder().decode(keyBase64);
    try {
      return KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(key));
    } catch (NoSuchAlgorithmException | InvalidKeySpecException e) {
      throw new RuntimeException(e);
    }
  }

  @Override
  public Key getKey(KeyUsage usage) {
    if (hoomJwtSigningKey == null) {
      synchronized (lock) {
        if (hoomJwtSigningKey == null) {
          hoomJwtSigningKey = loadHoomJwtSigningKey();
        }
      }
    }
    if (usage == KeyUsage.HOOM_JWT_VERIFICATION) {
      return hoomJwtSigningKey;
    }
    throw new IllegalArgumentException(String.format("Unrecognized KeyUsage: %s", usage));
  }
}
