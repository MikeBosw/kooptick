package com.worthworth.scaffold.common.error;

import com.kooptick.jooptick.notify.admin.entity.NotificationKey;

/** An exception that should be forwarded to Michael. */
public final class MichaelException extends RuntimeException {

  private final NotificationKey key;
  private final String detail;

  public MichaelException(NotificationKey key, String detail) {
    this(key, detail, null);
  }

  public MichaelException(NotificationKey key, String detail, Throwable cause) {
    super("%s: %s".formatted(key.value(), detail), cause);
    this.key = key;
    this.detail = detail;
  }

  public NotificationKey getKey() {
    return key;
  }

  public String getDetail() {
    return detail;
  }
}
