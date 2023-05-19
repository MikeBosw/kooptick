package com.loopathena.scaffold.common.error;

import java.util.concurrent.atomic.AtomicBoolean;

/** An exception whose error message, without a stack trace, is enough to explain what happened. */
public class ReadableException extends RuntimeException {
  public enum AlertStatus {
    ALERT_SENT,
    ALERT_NOT_SENT;

    private boolean isAlertSent() {
      return this == ALERT_SENT;
    }
  }

  private final String debugInfo;
  private final AtomicBoolean wasAlertSent = new AtomicBoolean();

  @SuppressWarnings({"unused"})
  public ReadableException(String readableMessage) {
    this(readableMessage, null, AlertStatus.ALERT_NOT_SENT, null);
  }

  @SuppressWarnings({"unused", "BooleanParameter"})
  public ReadableException(String readableMessage, AlertStatus alreadyAlerted) {
    this(readableMessage, null, alreadyAlerted, null);
  }

  public ReadableException(String readableMessage, String debugInfo) {
    this(readableMessage, debugInfo, AlertStatus.ALERT_NOT_SENT, null);
  }

  @SuppressWarnings({"unused", "BooleanParameter"})
  public ReadableException(String readableMessage, String debugInfo, AlertStatus alreadyAlerted) {
    this(readableMessage, debugInfo, alreadyAlerted, null);
  }

  @SuppressWarnings({"unused", "BooleanParameter"})
  public ReadableException(
      String readableMessage, String debugInfo, AlertStatus alreadyAlerted, Throwable cause) {
    super(readableMessage, cause);
    this.debugInfo = debugInfo;
    this.wasAlertSent.set(alreadyAlerted.isAlertSent());
  }

  /** Returns the human-readable message. */
  @Override
  public String getMessage() {
    return super.getMessage();
  }

  /**
   * Changes the state of this exception such that it indicates an alert was sent - unless this was
   * already done.
   *
   * <p>Returns true if this is the first time the alert flag has been set. Returns false otherwise.
   */
  @SuppressWarnings("unused")
  public boolean prepareToAlert() {
    return wasAlertSent.compareAndSet(false, true);
  }

  @Override
  public String toString() {
    if (debugInfo == null) {
      return super.toString();
    }
    return "%s - %s".formatted(super.toString(), debugInfo);
  }
}
