package com.kooptick.fick.auth;

import com.google.auto.value.AutoValue;
import com.google.common.collect.ImmutableSet;

@AutoValue
public abstract class JwtInfo {

  abstract ImmutableSet<Role> roles();

  public static JwtInfo create(ImmutableSet<Role> roles) {
    return new AutoValue_JwtInfo(roles);
  }
}
