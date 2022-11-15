package com.loopathena.scaffold.common.error;

/** An exception whose error message, without a stack trace, is enough to explain what happened. */
public class ReadableException extends RuntimeException {
  private final String debugInfo;

  public ReadableException(String readableMessage) {
    this(readableMessage, null, null);
  }

  public ReadableException(String readableMessage, String debugInfo) {
    this(readableMessage, debugInfo, null);
  }

  public ReadableException(String readableMessage, String debugInfo, Throwable cause) {
    super(readableMessage, cause);
    this.debugInfo = debugInfo;
  }

  @SuppressWarnings("unused")
  public static ReadableException saying(String format, Object... args) {
    return new ReadableException(format.formatted(args));
  }

  /** Returns the human-readable message. */
  @Override
  public String getMessage() {
    return super.getMessage();
  }

  @Override
  public String toString() {
    if (debugInfo == null) {
      return super.toString();
    }
    return "%s - %s".formatted(super.toString(), debugInfo);
  }
}
