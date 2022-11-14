package com.loopathena.scaffold.common.thread;

public enum ThreadFlag {
  INTERRUPTED,
  UNINTERRUPTED;

  public boolean wasInterrupted() {
    return this == INTERRUPTED;
  }
}
