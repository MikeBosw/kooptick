package com.loopathena.scaffold.common.alert.entity;

import java.util.Arrays;
import java.util.Optional;

public record Alert<V>(Optional<V> victim, AlertKey key, String detail, Object... forLogging) {
  public record NotificationBuilderWithTopic<V>(Optional<V> arg0, String arg1) {
    public NotificationBuilderWithDetail<V> saying(String saying) {
      return new NotificationBuilderWithDetail<>(arg0, AlertKey.of(arg1), saying);
    }
  }

  public record NotificationBuilderWithDetail<V>(Optional<V> zArg0, AlertKey zArg1, String zArg2) {
    public Alert<V> withDebugInfo(Object... debugInfo) {
      return new Alert<>(zArg0, zArg1, zArg2, debugInfo);
    }

    public void send(AlertSender<V> sender) {
      sender.send(withDebugInfo());
    }
  }

  public static <T> NotificationBuilder<T> builder() {
    return new NotificationBuilder<>();
  }

  public record NotificationBuilderWithVictim<V>(Optional<V> arg) {
    public NotificationBuilderWithTopic<V> about(String topic) {
      return new NotificationBuilderWithTopic<>(arg, topic);
    }

    public NotificationBuilderWithTopic<V> about(AlertKey topic) {
      return new NotificationBuilderWithTopic<>(arg, topic.value());
    }
  }

  public record NotificationBuilderWithSeverity<V>(Alert.Severity severity) {
    public NotificationBuilderWithVictim<V> affecting(V victim) {
      return new NotificationBuilderWithVictim<>(Optional.of(victim));
    }

    public NotificationBuilderWithVictim<V> affectingSomeone() {
      return new NotificationBuilderWithVictim<>(Optional.empty());
    }
  }

  public record NotificationBuilder<V>() {
    public NotificationBuilderWithSeverity<V> severity(Alert.Severity severity) {
      return new NotificationBuilderWithSeverity<>(severity);
    }
  }

  public void send(AlertSender<V> sender) {
    sender.send(this);
  }

  @Override
  public String toString() {
    String formatted;
    try {
      formatted = detail.formatted(forLogging);
    } catch (RuntimeException e) {
      formatted = detail + "[bad fmt, args=%s]".formatted(Arrays.toString(forLogging));
    }
    return "Alert{" + "victim=" + victim + ", key=" + key + ", detail='" + formatted + '}';
  }

  public enum Severity {
    BENIGN,
    WARNING,
    ERROR,
    CRITICAL;
  }
}
