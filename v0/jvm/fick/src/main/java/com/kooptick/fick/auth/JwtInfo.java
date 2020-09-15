package com.kooptick.fick.auth;

import com.google.auto.value.AutoValue;
import com.google.common.collect.ImmutableSet;
import com.kooptick.fick.entity.User;
import java.time.Instant;

@AutoValue
public abstract class JwtInfo {

  public abstract ImmutableSet<Role> roles();

  public abstract User user();

  public abstract Instant expiration();

  public static Builder builder() {
    return new AutoValue_JwtInfo.Builder();
  }

  @AutoValue.Builder
  abstract static class Builder {

    abstract Builder roles(ImmutableSet<Role> roles);

    abstract Builder user(User user);

    abstract Builder expiration(Instant expiration);

    abstract JwtInfo build();
  }
}
