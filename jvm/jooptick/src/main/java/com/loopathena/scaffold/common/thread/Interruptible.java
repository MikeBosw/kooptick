package com.loopathena.scaffold.common.thread;

public interface Interruptible<E> {
  E run() throws InterruptedException;

  interface Void {
    void run() throws InterruptedException;
  }
}
