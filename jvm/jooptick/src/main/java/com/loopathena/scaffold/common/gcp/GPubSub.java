package com.loopathena.scaffold.common.gcp;

import com.google.api.gax.core.CredentialsProvider;
import com.google.cloud.pubsub.v1.MessageReceiver;
import com.google.cloud.pubsub.v1.Subscriber;
import com.google.pubsub.v1.ProjectSubscriptionName;
import java.time.Duration;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import javax.inject.Singleton;

@Singleton
public final class GPubSub {
  private final String projectId;

  public GPubSub(String projectId) {
    this.projectId = projectId;
  }

  public interface GSubscription {
    void stop(Duration timeout);

    default void stop() {
      stop(Duration.ofSeconds(3));
    }
  }

  public GSubscription subscribe(
      MessageReceiver receiver, String subscriptionId, CredentialsProvider auth) {
    final var subscriptionName = ProjectSubscriptionName.of(projectId, subscriptionId);
    final var subscriber =
        Subscriber.newBuilder(subscriptionName, receiver).setCredentialsProvider(auth).build();
    subscriber.startAsync().awaitRunning();
    return (timeout) -> {
      try {
        subscriber.awaitTerminated(timeout.toMillis(), TimeUnit.MILLISECONDS);
      } catch (TimeoutException timeoutException) {
        subscriber.stopAsync();
      }
    };
  }
}
