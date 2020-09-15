package com.kooptick.fick.auth;

import static com.google.common.base.Preconditions.checkArgument;

import java.util.Optional;

public interface JwtParser {
  Optional<JwtInfo> decode(String jwt);

  default Optional<JwtInfo> decodeHeader(String jwt) {
    checkArgument(jwt.startsWith("Bearer "));
    return decode(jwt.substring("Bearer ".length()).trim());
  }
}
