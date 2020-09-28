package com.worthworth.scaffold.common.error;

public final class HumanReadableException extends RuntimeException {
  private final String debugInfo;

  public HumanReadableException(String humanReadableMessage, String debugInfo) {
    this(humanReadableMessage, debugInfo, null);
  }

  public HumanReadableException(String humanReadableMessage, String debugInfo, Throwable cause) {
    super(humanReadableMessage, cause);
    this.debugInfo = debugInfo;
  }

  @Override
  public String toString() {
    return "%s - %s".formatted(super.toString(), debugInfo);
  }

  /** Returns the human-readable message. */
  @Override
  public String getMessage() {
    return super.getMessage();
  }
}
