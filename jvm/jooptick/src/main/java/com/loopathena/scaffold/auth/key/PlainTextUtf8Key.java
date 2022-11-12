package com.loopathena.scaffold.auth.key;

import java.security.Key;

interface PlainTextUtf8Key extends Key {
  @Override
  default String getAlgorithm() {
    return "none";
  }

  @Override
  default String getFormat() {
    return "UTF-8";
  }

  static PlainTextUtf8Key create(String value) {
    return value::getBytes;
  }
}
