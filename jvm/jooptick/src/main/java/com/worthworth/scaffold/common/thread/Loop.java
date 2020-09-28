package com.worthworth.scaffold.common.thread;

import java.time.Duration;

/**
 * Encapsulates a thread that repeatedly runs a command forever. The {@link Loop} waits a fixed
 * amount of time after the command completes before running the command again.
 */
public interface Loop {
  /**
   * Starts this {@link Loop} in a new thread.
   *
   * @throws IllegalStateException if this instance has already been started
   */
  void start();

  /**
   * Returns the name of the {@link Loop}. This name is also the name of the thread in which the
   * {@link Loop} runs.
   */
  String name();

  /**
   * Returns the amount of time to wait after the {@link Loop} instance's command has completed
   * before running the command again.
   */
  Duration interval();

  /** Returns the command to run. */
  Runnable command();
}
