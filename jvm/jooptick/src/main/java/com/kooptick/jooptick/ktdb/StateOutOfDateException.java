package com.kooptick.jooptick.ktdb;

public final class StateOutOfDateException extends RuntimeException {
  public StateOutOfDateException() {}

  public StateOutOfDateException(String message) {
    super(message);
  }
}
