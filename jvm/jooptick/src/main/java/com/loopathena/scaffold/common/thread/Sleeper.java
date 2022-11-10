package com.loopathena.scaffold.common.thread;

import java.time.Duration;

/**
 * Component that causes the current thread to sleep for the specified duration. Exists purely for
 * mocking purposes, allowing tests to replace {@link Thread#sleep} in the same spirit as that of
 * {@link com.loopathena.scaffold.common.time.WallClock}.
 */
public interface Sleeper {
  void sleep(Duration duration) throws InterruptedException;
}
