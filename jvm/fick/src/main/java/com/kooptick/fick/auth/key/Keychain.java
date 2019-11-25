package com.kooptick.fick.auth.key;

import java.security.Key;

public interface Keychain {
  Key getKey(KeyUsage usage);
}
