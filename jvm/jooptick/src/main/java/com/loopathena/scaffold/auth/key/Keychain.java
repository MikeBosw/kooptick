package com.loopathena.scaffold.auth.key;

import java.security.Key;

public interface Keychain {
  Key getKey(KeyUsage usage) throws NoSuchKeyException;

  default String getKeyString(KeyUsage usage) throws NoSuchKeyException {
    return getKey(usage).toString();
  }

  default boolean hasKey(KeyUsage usage) {
    try {
      getKey(usage);
    } catch (NoSuchKeyException e) {
      return false;
    }
    return true;
  }

  class NoSuchKeyException extends RuntimeException {
    public NoSuchKeyException(String msg) {
      super(msg);
    }
  }
}
