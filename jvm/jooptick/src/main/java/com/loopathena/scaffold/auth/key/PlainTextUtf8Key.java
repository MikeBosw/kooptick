package com.loopathena.scaffold.auth.key;

import static com.google.common.base.Preconditions.checkArgument;

import java.nio.charset.StandardCharsets;
import java.security.Key;

interface PlainTextUtf8Key extends Key {
  @Override
  default String getAlgorithm() {
    return "none";
  }

  @Override
  default String getFormat() {
    return StandardCharsets.UTF_8.name();
  }

  static PlainTextUtf8Key create(String value) {
    checkArgument(!value.isBlank());
    return new PlainTextUtf8Key() {
      @Override
      public byte[] getEncoded() {
        return value.getBytes(StandardCharsets.UTF_8);
      }

      @Override
      public String toString() {
        return value;
      }
    };
  }
}
