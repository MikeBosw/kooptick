package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkArgument;

public record Retries(int retries) {
  public Retries {
    checkArgument(retries >= 0, "retries cannot be negative: %s", retries);
  }

  public static Retries of(int retries) {
    return new Retries(retries);
  }
}
