package com.loopathena.scaffold.common.alert.entity;

import com.loopathena.scaffold.common.alert.AlertSender;
import java.util.Arrays;
import java.util.Optional;

public record Alert<V>(
    Optional<V> victim, AlertKey key, Severity severity, String detail, Object... forLogging) {
  public static <T> NotificationBuilder<T> builder() {
    return new NotificationBuilder<>();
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
    return "Alert{" + "affecting=" + victim + ", key=" + key + ", detail='" + formatted + '}';
  }

  public enum Severity {
    BENIGN,
    WARNING,
    ERROR,
    CRITICAL
  }

  public record NotificationBuilderWithTopic<V>(Severity argA, Optional<V> arg0, String arg1) {
    public NotificationBuilderWithDetail<V> saying(String saying) {
      return new NotificationBuilderWithDetail<>(argA, arg0, AlertKey.of(arg1), saying);
    }
  }

  public record NotificationBuilderWithDetail<V>(
      Severity argA, Optional<V> zArg0, AlertKey zArg1, String zArg2) {
    public Alert<V> withDebugInfo(Object... debugInfo) {
      return new Alert<>(zArg0, zArg1, argA, zArg2, debugInfo);
    }

    public void send(AlertSender<V> sender) {
      sender.send(withDebugInfo());
    }
  }

  public record NotificationBuilderWithVictim<V>(Severity severity, Optional<V> arg) {
    public NotificationBuilderWithTopic<V> about(String topic) {
      return new NotificationBuilderWithTopic<>(severity, arg, topic);
    }

    public NotificationBuilderWithTopic<V> about(AlertKey topic) {
      return new NotificationBuilderWithTopic<>(severity, arg, topic.value());
    }
  }

  public record NotificationBuilderWithSeverity<V>(Severity severity) {
    public NotificationBuilderWithVictim<V> affecting(V victim) {
      return new NotificationBuilderWithVictim<>(severity, Optional.of(victim));
    }

    public NotificationBuilderWithVictim<V> affectingSomeone() {
      return new NotificationBuilderWithVictim<>(severity, Optional.empty());
    }

    public NotificationBuilderWithVictim<V> affectingMaybe(Optional<V> somebodyOrNobody) {
      return new NotificationBuilderWithVictim<>(severity, somebodyOrNobody);
    }
  }

  public record NotificationBuilder<V>() {
    public NotificationBuilderWithSeverity<V> severity(Severity severity) {
      return new NotificationBuilderWithSeverity<>(severity);
    }
  }
}
