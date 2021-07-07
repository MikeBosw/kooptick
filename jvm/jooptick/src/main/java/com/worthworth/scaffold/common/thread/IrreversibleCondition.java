package com.worthworth.scaffold.common.thread;

import com.google.common.flogger.FluentLogger;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** A condition that, once met, will never be reversed. */
public final class IrreversibleCondition {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final ReentrantLock conditionLock = new ReentrantLock();
  private final Condition condition = conditionLock.newCondition();
  private final String name;

  private boolean met;

  public IrreversibleCondition(String name) {
    this.name = name;
  }

  /**
   * If this condition has already been met, returns immediately. Otherwise, awaits until the
   * condition is met, unless interrupted. If interrupted, returns and sets the current thread's
   * interrupt flag to true.
   */
  public void awaitInterruptibly() {
    try {
      conditionLock.lockInterruptibly();
      if (met) {
        return;
      }
      condition.await();
    } catch (InterruptedException e) {
      logger.atInfo().log("no longer awaiting %s because interruption requested", name);
      Thread.currentThread().interrupt();
    } finally {
      if (conditionLock.isHeldByCurrentThread()) {
        conditionLock.unlock();
      }
    }
  }

  /** Wakes up every thread currently awaiting this condition. Uninterruptible. */
  public void trigger() {
    try {
      conditionLock.lock();
      met = true;
      condition.signalAll();
    } finally {
      if (conditionLock.isHeldByCurrentThread()) {
        conditionLock.unlock();
      }
    }
  }
}
