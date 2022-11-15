package com.loopathena.scaffold.common.process;

import static com.google.api.client.util.Preconditions.checkState;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Queue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Collectors;
import javax.inject.Singleton;

@Singleton
public final class Startup {
  private static final FluentLogger logger = forEnclosingClass();
  private final AtomicBoolean starting = new AtomicBoolean();
  private final Queue<NamedRunnable> ceremonies = new ConcurrentLinkedQueue<>();
  private final Lock postscriptsLock = new ReentrantLock();
  private final BlockingQueue<NamedRunnable> postscripts = new LinkedBlockingQueue<>();
  private volatile boolean finishing = false;

  /**
   * Make something happen after all services have been started. Note that unlike actions added via
   * {@link #addCeremony}, the success of these actions is considered optional. It will not impede
   * startup if they fail.
   */
  public void postscript(String component, Runnable runnable) {
    try {
      postscriptsLock.lockInterruptibly();
      checkState(!finishing, "already started! cannot add post-startup step: %s", component);
      postscripts.add(new NamedRunnable(component, runnable));
    } catch (InterruptedException ignored) {
    } finally {
      postscriptsLock.unlock();
    }
  }

  public void addCeremony(String component, Runnable runnable) {
    checkState(!starting.get(), "already starting! cannot add new startup ceremony: %s", component);
    ceremonies.add(new NamedRunnable(component, runnable));
  }

  public void init() {
    if (!starting.compareAndSet(false, true)) {
      return;
    }
    for (NamedRunnable ceremony : ceremonies) {
      ceremony.runnable().run();
      logger.atInfo().log("ran start-up ceremony for %s", ceremony);
    }
    logger.atInfo().log("finished running start-up ceremonies");
    Collection<NamedRunnable> steps;
    try {
      postscriptsLock.lockInterruptibly();
      finishing = true;
      steps = new ArrayList<>(postscripts.size() * 2);
      postscripts.drainTo(steps);
    } catch (InterruptedException e) {
      logger.atInfo().log("not running startup post-steps because shutdown in progress");
      return;
    } finally {
      postscriptsLock.unlock();
    }
    for (NamedRunnable step : steps) {
      try {
        step.runnable().run();
      } catch (Exception e) {
        logger.atWarning().withCause(e).log("post-startup step failed for %s", step);
      }
    }
    logger.atInfo().log(
        "ran post-start-up ceremonies for %s",
        steps.stream().map(NamedRunnable::toString).collect(Collectors.joining(", ")));
  }

  record NamedRunnable(String component, Runnable runnable) {
    @Override
    public String toString() {
      return component;
    }
  }
}
