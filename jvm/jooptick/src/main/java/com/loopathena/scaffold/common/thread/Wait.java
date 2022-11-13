package com.loopathena.scaffold.common.thread;

public enum Wait {
  INTERRUPTED,
  UNINTERRUPTED;

  public boolean wasInterrupted() {
    return this == INTERRUPTED;
  }
}
