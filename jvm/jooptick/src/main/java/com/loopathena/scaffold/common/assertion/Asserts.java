package com.loopathena.scaffold.common.assertion;

import static com.google.common.base.Preconditions.checkArgument;

import java.util.Optional;

public final class Asserts {
  private Asserts() {}

  @SuppressWarnings("OptionalUsedAsFieldOrParameterType")
  public static void checkPresent(Optional<?> maybe, String errorMessageTemplate, Object... args) {
    checkArgument(maybe.isPresent(), errorMessageTemplate, args);
  }

  @SuppressWarnings("OptionalUsedAsFieldOrParameterType")
  public static void checkEmpty(Optional<?> maybe, String errorMessageTemplate, Object... args) {
    checkArgument(maybe.isEmpty(), errorMessageTemplate, args);
  }
}
