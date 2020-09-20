package com.kooptick.jooptick.auth.key;

import java.security.Key;

public interface Keychain {
  Key getKey(KeyUsage usage);
}
