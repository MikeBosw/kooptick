package com.kooptick.jooptick.hostfully;

public final class HostfullyHttpException extends RuntimeException {
  private final int statusCode;

  public HostfullyHttpException(String summary, int statusCode, String detail) {
    super("%s: %s".formatted(summary, detail));
    this.statusCode = statusCode;
  }

  public int statusCode() {
    return statusCode;
  }
}
