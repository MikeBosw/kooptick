package com.loopathena.scaffold.common.thread;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import java.time.Duration;
import java.util.concurrent.ConcurrentMap;

/** See {@link Loop}. */
public abstract class AbstractLoop implements Loop {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private static final ConcurrentMap<Class<? extends AbstractLoop>, Boolean> STARTED =
      Maps.newConcurrentMap();

  private final Runnable command;
  private final Duration interval;
  private final String name;

  /**
   * Constructs this {@link AbstractLoop}.
   *
   * @param command The command to run.
   * @param interval The amount of time to wait after the command has completed before running the
   *     command again.
   * @param name The name of this {@link AbstractLoop}. This name is also the name of the thread in
   *     which the {@link AbstractLoop} runs.
   */
  protected AbstractLoop(Runnable command, Duration interval, String name) {
    this.command = command;
    this.interval = interval;
    this.name = name;
  }

  @Override
  public final void start() {
    checkState(STARTED.put(this.getClass(), true) == null, "already started");
    Thread thread =
        new Thread(
            () -> {
              while (true) {
                try {
                  command.run();
                } catch (Exception e) {
                  logger.atSevere().withCause(e).log("error when running command");
                }
                try {
                  Thread.sleep(interval.toMillis());
                } catch (InterruptedException e) {
                  logger.atWarning().withCause(e).log("ceasing %s; thread interrupted", name);
                  Thread.currentThread().interrupt();
                  break;
                }
              }
            },
            name);
    thread.setDaemon(true);
    thread.start();
  }

  @Override
  public final String name() {
    return name;
  }

  @Override
  public final Duration interval() {
    return interval;
  }

  @Override
  public final Runnable command() {
    return command;
  }
}
