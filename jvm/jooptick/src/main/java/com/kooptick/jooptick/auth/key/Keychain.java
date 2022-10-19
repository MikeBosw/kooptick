package com.kooptick.jooptick.auth.key;

import java.security.Key;

public interface Keychain {
  Key getKey(KeyUsage usage) throws NoSuchKeyException;

  class NoSuchKeyException extends RuntimeException {
    public NoSuchKeyException(String msg) {
      super(msg);
    }
  }
}
