package com.loopathena.scaffold.common.process;

import static com.google.api.client.util.Preconditions.checkState;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import javax.inject.Singleton;

@Singleton
public class Startup {
  private static final FluentLogger logger = forEnclosingClass();
  private final AtomicBoolean started;
  private final ConcurrentLinkedQueue<NamedRunnable> ceremonies;

  Startup() {
    started = new AtomicBoolean();
    ceremonies = new ConcurrentLinkedQueue<>();
  }

  public void addCeremony(String component, Runnable runnable) {
    checkState(!started.get(), "already started! cannot add new startup ceremony: %s", component);
    ceremonies.add(new NamedRunnable(component, runnable));
  }

  public void init() {
    started.compareAndSet(false, true);
    for (NamedRunnable ceremony : ceremonies) {
      ceremony.runnable().run();
      logger.atInfo().log("ran start-up ceremony for %s", ceremony.component());
    }
    logger.atInfo().log("finished running start-up ceremonies");
  }

  record NamedRunnable(String component, Runnable runnable) {}
}
