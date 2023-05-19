package com.loopathena.scaffold.common.error;

/** A {@link ReadableException} the responsibility for which is the client's. */
public final class ClientException extends ReadableException {
  public ClientException(String readableMessage, String debugInfo, Throwable cause) {
    super(readableMessage, debugInfo, AlertStatus.ALERT_NOT_SENT, cause);
  }

  public static ClientException saying(String format, Object... args) {
    return new ClientException(format.formatted(args), null, null);
  }
}
