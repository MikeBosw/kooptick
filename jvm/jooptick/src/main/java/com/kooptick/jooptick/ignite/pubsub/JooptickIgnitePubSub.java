package com.kooptick.jooptick.ignite.pubsub;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.auth.google.GcpAuth;
import com.loopathena.scaffold.common.gcp.GPubSub;
import com.loopathena.scaffold.common.gcp.GPubSub.GSubscription;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicReference;
import javax.inject.Inject;

public final class JooptickIgnitePubSub {
  private static final FluentLogger logger = forEnclosingClass();
  private final GcpAuth auth;
  private final GPubSub pubSub;
  private final AtomicReference<GSubscription> subscription = new AtomicReference<>();

  @Inject
  JooptickIgnitePubSub(GcpAuth auth, GPubSub pubSub) {
    this.auth = auth;
    this.pubSub = pubSub;
  }

  /** Establishes exactly one subscription to the ignite topic. */
  public void start() {
    try {
      subscription.updateAndGet(
          (existing) -> {
            if (existing != null) {
              return existing;
            }
            return pubSub.subscribe(
                (message, consumer) -> {
                  String payload = message.getData().toStringUtf8();
                  logger.atInfo().log("received pub-sub message: %s", payload);
                  consumer.ack();
                },
                "ignite-general-sub",
                auth::credentials);
          });
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("failed to start pub-sub subscription");
    }
  }

  /** Stops the active subscription, if any, and discards it. */
  public void stop() {
    subscription.updateAndGet(
        (existing) -> {
          if (existing != null) {
            existing.stop(Duration.ofMillis(1));
          }
          return null;
        });
  }
}
