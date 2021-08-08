package com.worthworth.scaffold.common.alert.entity;

import java.util.Optional;

public record Alert<V>(Optional<V> victim, AlertKey key, String detail, Object... forLogging) {
  public record NotificationBuilderWithTopic<V>(Optional<V> arg0, String arg1) {
    public NotificationBuilderWithDetail<V> saying(String format, Object... args) {
      return new NotificationBuilderWithDetail<>(arg0, AlertKey.of(arg1), format.formatted(args));
    }
  }

  public record NotificationBuilderWithDetail<V>(
      Optional<V> zArg0, AlertKey zArg1, String zArg2, Object... zArgs2) {
    public Alert<V> withDebugInfo(Object... debugInfo) {
      return new Alert<V>(zArg0, zArg1, zArg2.formatted(zArgs2), debugInfo);
    }

    public void send(AlertSender<V> sender) {
      sender.send(withDebugInfo());
    }
  }

  public static <T> NotificationBuilder<T> builder() {
    return new NotificationBuilder<T>();
  }

  public record NotificationBuilderWithVictim<V>(Optional<V> arg) {
    public NotificationBuilderWithTopic<V> about(String topic, Object... args) {
      return new NotificationBuilderWithTopic<V>(arg, topic.formatted(args));
    }

    public NotificationBuilderWithTopic<V> about(AlertKey topic) {
      return new NotificationBuilderWithTopic<>(arg, topic.value());
    }
  }

  public record NotificationBuilder<V>() {
    public NotificationBuilderWithVictim<V> affecting(V victim) {
      return new NotificationBuilderWithVictim<>(Optional.of(victim));
    }

    public NotificationBuilderWithVictim<V> affectingSomeone() {
      return new NotificationBuilderWithVictim<>(Optional.empty());
    }
  }

  public void send(AlertSender<V> sender) {
    sender.send(this);
  }
}
