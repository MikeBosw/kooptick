package com.loopathena.scaffold.common.thread;

public enum Wait {
  INTERRUPTED,
  UNINTERRUPTED;

  public void throwIfInterrupted() throws InterruptedException {
    if (this == INTERRUPTED) {
      throw new InterruptedException();
    }
  }
}
