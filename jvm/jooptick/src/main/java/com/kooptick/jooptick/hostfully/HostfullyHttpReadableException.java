package com.kooptick.jooptick.hostfully;

import com.loopathena.scaffold.common.error.ReadableException;

public class HostfullyHttpReadableException extends ReadableException {
  private final int statusCode;

  public HostfullyHttpReadableException(String readableMessage, String debugInfo, int statusCode) {
    super(readableMessage, debugInfo);
    this.statusCode = statusCode;
  }

  public int statusCode() {
    return statusCode;
  }
}
