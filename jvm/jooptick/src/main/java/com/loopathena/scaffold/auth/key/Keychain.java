package com.loopathena.scaffold.auth.key;

import java.security.Key;

public interface Keychain {
  Key getKey(KeyUsage usage);
}
