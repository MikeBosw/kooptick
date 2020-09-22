package com.kooptick.jooptick.common.error;

public final class HumanReadableException extends RuntimeException {
  private final String debugInfo;

  public HumanReadableException(String humanReadableMessage, String debugInfo) {
    super(humanReadableMessage);
    this.debugInfo = debugInfo;
  }

  public HumanReadableException(String humanReadableMessage, String debugInfo, Throwable cause) {
    super(humanReadableMessage, cause);
    this.debugInfo = debugInfo;
  }

  @Override
  public String toString() {
    return "%s - %s".formatted(super.toString(), debugInfo);
  }
}
