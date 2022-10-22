package com.loopathena.scaffold.common.error;

import com.loopathena.scaffold.common.alert.entity.AlertKey;

/** An exception that should be forwarded to Michael. */
public final class MichaelException extends RuntimeException {

  private final AlertKey key;
  private final String detail;

  public MichaelException(AlertKey key, String detail) {
    this(key, detail, null);
  }

  public MichaelException(AlertKey key, String detail, Throwable cause) {
    super("%s: %s".formatted(key.value(), detail), cause);
    this.key = key;
    this.detail = detail;
  }

  public AlertKey getKey() {
    return key;
  }

  public String getDetail() {
    return detail;
  }
}
