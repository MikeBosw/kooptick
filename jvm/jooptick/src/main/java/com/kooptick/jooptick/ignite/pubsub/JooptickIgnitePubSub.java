package com.kooptick.jooptick.ignite.pubsub;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.demo.HostfullyDemoNuke;
import com.loopathena.scaffold.auth.google.GcpAuth;
import com.loopathena.scaffold.common.gcp.GPubSub;
import com.loopathena.scaffold.common.gcp.GPubSub.GSubscription;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Threads;
import java.util.Queue;
import java.util.concurrent.LinkedBlockingDeque;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;
import javax.inject.Inject;

public final class JooptickIgnitePubSub {
  private static final FluentLogger logger = forEnclosingClass();
  private final GcpAuth auth;
  private final GPubSub pubSub;
  private final Lock lock = new ReentrantLock();
  private final Queue<String> work = new LinkedBlockingDeque<>(1000);
  private final HostfullyDemoNuke nuke;
  private final Shutdown shutdown;
  private volatile State state;

  @Inject
  JooptickIgnitePubSub(GcpAuth auth, GPubSub pubSub, HostfullyDemoNuke nuke, Shutdown shutdown) {
    this.auth = auth;
    this.pubSub = pubSub;
    this.nuke = nuke;
    this.shutdown = shutdown;
  }

  /** Establishes exactly one subscription to the ignite topic. Begins work. */
  public void start() {
    try {
      lock.lock();
      if (state != null) {
        return;
      }
      final var subscription =
          pubSub.subscribe(
              (message, consumer) -> {
                String payload = message.getData().toStringUtf8();
                logger.atInfo().log("received pub-sub message: %s", payload);
                boolean accepted = work.offer(payload);
                if (!accepted) {
                  logger.atSevere().log("too many queued pub-sub messages, rejected: %s", payload);
                } else {
                  consumer.ack();
                }
              },
              "ignite-general-sub",
              auth::credentials);
      final var worker = Threads.newSingleThreadScheduledExecutor("pub-sub worker", shutdown);
      worker.scheduleWithFixedDelay(this::doWork, 0, 1, TimeUnit.SECONDS);
      state = new State(subscription, worker);
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to start pub-sub subscription");
    } finally {
      lock.unlock();
    }
  }

  private void doWork() {
    String payload;
    while ((payload = work.poll()) != null) {
      if (payload.equals("nuke demo data")) {
        logger.atInfo().log("nuke-demo received, will nuke demo data");
        nuke.raze();
      } else {
        logger.atInfo().log("ignoring pub-sub message: %s", payload);
      }
    }
  }

  /** Stops the active subscription, if any, and discards it. Halts work. */
  public void stop() {
    try {
      lock.lock();
      if (state == null) {
        return;
      }
      state.subscription.stop();
      state.worker.shutdownNow();
      state = null;
    } finally {
      lock.unlock();
    }
  }

  private record State(GSubscription subscription, ScheduledExecutorService worker) {}
}
