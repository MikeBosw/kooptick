package com.kooptick.jooptick.notify.admin.entity;

public record NotificationKey(String value) {
  public static NotificationKey of(String fmt, Object... args) {
    return new NotificationKey(fmt.formatted(args));
  }
}
