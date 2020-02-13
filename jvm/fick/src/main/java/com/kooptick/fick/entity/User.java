package com.kooptick.fick.entity;

import com.google.auto.value.AutoValue;

@AutoValue
public abstract class User {
  public static Builder builder() {
    return new AutoValue_User.Builder();
  }

  public abstract String id();

  public abstract String username();

  @AutoValue.Builder
  public abstract static class Builder {

    public abstract Builder id(String id);

    public abstract Builder username(String username);

    public abstract User build();
  }

  @Override
  public String toString() {
    return username();
  }
}
