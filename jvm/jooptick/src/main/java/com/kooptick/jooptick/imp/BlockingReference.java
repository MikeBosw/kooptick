package com.kooptick.jooptick.imp;

import java.util.Optional;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Function;
import java.util.function.Supplier;

final class BlockingReference<T> {
  private T object;
  private volatile String lastThreadToMutate = null;
  private final ReentrantLock lock = new ReentrantLock();

  private <E> E withLock(Supplier<E> op) throws InterruptedException {
    boolean interrupted = false;
    try {
      lock.lockInterruptibly();
      return op.get();
    } catch (InterruptedException e) {
      interrupted = true;
      throw e;
    } finally {
      if (!interrupted) {
        lock.unlock();
      }
    }
  }

  public T get() throws InterruptedException {
    return withLock(() -> object);
  }

  public boolean compareAndSet(T current, T next) throws InterruptedException {
    return withLock(
        () -> {
          if (object != current) {
            return false;
          }
          lastThreadToMutate = Thread.currentThread().getName();
          object = next;
          return true;
        });
  }

  public T updateAndGet(Function<T, T> op) throws InterruptedException {
    return withLock(
        () -> {
          object = op.apply(object);
          lastThreadToMutate = Thread.currentThread().getName();
          return object;
        });
  }

  public Optional<String> getLastMutator() {
    return Optional.ofNullable(lastThreadToMutate);
  }
}
