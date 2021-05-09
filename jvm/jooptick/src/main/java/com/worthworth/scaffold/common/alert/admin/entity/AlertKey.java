package com.worthworth.scaffold.common.alert.admin.entity;

public record AlertKey(String value) {
  public static AlertKey of(String fmt, Object... args) {
    return new AlertKey(fmt.formatted(args));
  }
}
