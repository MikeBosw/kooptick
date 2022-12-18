package com.loopathena.scaffold.common.process;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.Lists;
import com.google.common.flogger.FluentLogger;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;
import javax.inject.Singleton;
import sun.misc.Signal;

@Singleton
public final class Shutdown {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final List<Runnable> onShutdown;
  private final AtomicBoolean installed = new AtomicBoolean();
  private final AtomicBoolean initiated = new AtomicBoolean();
  private final Lock lock = new ReentrantLock();

  @Inject
  Shutdown() {
    onShutdown = Lists.newArrayList();
  }

  /**
   * @param action for example, "stop FoobarService db worker"
   */
  public void addCeremony(String action, Runnable onShutdown) {
    try {
      lock.lock();
      checkState(!installed.get(), "too late to add to ceremonies; they were installed already");
      logger.atInfo().log("adding shutdown ceremony: %s", action);
      this.onShutdown.add(
          () -> {
            logger.atInfo().log("running shutdown ceremony: %s", action);
            onShutdown.run();
          });
    } finally {
      lock.unlock();
    }
  }

  public void installAndLockCeremonies() {
    checkState(installed.compareAndSet(false, true), "already installed");
    Runtime.getRuntime().addShutdownHook(new Thread(this::initiate));
    Signal.handle(new Signal("TERM"), ignored -> this.initiate());
    Signal.handle(new Signal("INT"), ignored -> this.initiate());
    logger.atInfo().log("finished adding shutdown ceremonies");
  }

  public void initiate() {
    if (!initiated.compareAndSet(false, true)) {
      return;
    }
    Thread killSoonNoMatterWhat =
        new Thread(
            () -> {
              try {
                Thread.sleep(5000);
              } catch (InterruptedException ignored) {
              }
              logger.atInfo().log("force killing app");
              System.exit(1);
            });
    killSoonNoMatterWhat.start();
    onShutdown.stream().parallel().forEach(Runnable::run);
    logger.atInfo().log("ran all shutdown ceremonies; exiting");
    var stubborn = getStubbornThreads(Thread.currentThread());
    if (stubborn.size() <= 0) {
      return;
    }
    logger.atInfo().log(
        "waiting 3s for %s thread%s that %s yet to shut down: %s",
        stubborn.size(),
        stubborn.size() == 1 ? "" : "s",
        stubborn.size() == 1 ? "has" : "have",
        stubborn);
    try {
      Thread.sleep(3000);
    } catch (InterruptedException ignored) {
    }
    if (getStubbornThreads(Thread.currentThread()).size() > 0) {
      logger.atSevere().log(
          "%s thread%s failed to shut down; will exit by force: %s",
          stubborn.size(), stubborn.size() == 1 ? "" : "s", stubborn);
      System.exit(1);
    } else {
      logger.atInfo().log("stubborn threads exited of their own accord");
    }
  }

  private ImmutableList<String> getStubbornThreads(Thread... ignored) {
    return Thread.getAllStackTraces().keySet().stream()
        .filter(t -> !t.isDaemon())
        .filter(Thread::isAlive)
        .filter(t -> !Arrays.asList(ignored).contains(t))
        .map(Thread::getName)
        .collect(toImmutableList());
  }
}
