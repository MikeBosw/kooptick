package com.loopathena.scaffold.common.flags;

/** An environment variable. See {@link Flags#env}. */
public sealed interface Var<T> permits FlagsSupport.AbstractVar {
  T get();

  String name();
}
