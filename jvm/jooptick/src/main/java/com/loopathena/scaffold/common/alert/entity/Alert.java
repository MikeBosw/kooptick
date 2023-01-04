package com.loopathena.scaffold.common.alert.entity;

import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.entity.User;
import java.util.Arrays;
import java.util.Optional;

public record Alert(
    Optional<? extends User> victim,
    AlertKey key,
    Severity severity,
    String detail,
    Object... forLogging) {

  public static NotificationBuilder builder() {
    return new NotificationBuilder();
  }

  public void send(AlertSender sender) {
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

  public record NotificationBuilderWithTopic(
      Severity argA, Optional<? extends User> arg0, String arg1) {
    public NotificationBuilderWithDetail saying(String saying) {
      return new NotificationBuilderWithDetail(argA, arg0, AlertKey.of(arg1), saying);
    }
  }

  public record NotificationBuilderWithDetail(
      Severity argA, Optional<? extends User> zArg0, AlertKey zArg1, String zArg2) {
    public Alert withDebugInfo(Object... debugInfo) {
      return new Alert(zArg0, zArg1, argA, zArg2, debugInfo);
    }

    public void send(AlertSender sender) {
      sender.send(withDebugInfo());
    }
  }

  public record NotificationBuilderWithVictim(Severity severity, Optional<? extends User> arg) {
    public NotificationBuilderWithTopic about(String topic) {
      return new NotificationBuilderWithTopic(severity, arg, topic);
    }

    public NotificationBuilderWithTopic about(AlertKey topic) {
      return new NotificationBuilderWithTopic(severity, arg, topic.value());
    }
  }

  public record NotificationBuilderWithSeverity(Severity severity) {
    public NotificationBuilderWithVictim affecting(User victim) {
      return new NotificationBuilderWithVictim(severity, Optional.of(victim));
    }

    public NotificationBuilderWithVictim affectingSomeone() {
      return new NotificationBuilderWithVictim(severity, Optional.empty());
    }

    public NotificationBuilderWithVictim affectingMaybe(Optional<? extends User> somebodyOrNobody) {
      return new NotificationBuilderWithVictim(severity, somebodyOrNobody);
    }
  }

  public record NotificationBuilder() {
    public NotificationBuilderWithSeverity severity(Severity severity) {
      return new NotificationBuilderWithSeverity(severity);
    }
  }
}
