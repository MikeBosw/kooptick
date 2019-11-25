package com.kooptick.fick.auth;

import com.google.auto.value.AutoValue;
import com.google.common.collect.ImmutableSet;
import com.kooptick.fick.entity.User;

@AutoValue
public abstract class JwtInfo {

  abstract ImmutableSet<Role> roles();

  abstract User user();

  public static JwtInfo create(ImmutableSet<Role> roles, User user) {
    return new AutoValue_JwtInfo(roles, user);
  }
}
