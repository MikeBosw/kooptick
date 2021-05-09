package com.worthworth.scaffold.common.alert.admin.entity;

public record Alert(AlertKey key, String detail, Object... forLogging) {
  public record NotificationBuilderWithTopic(String arg) {
    public NotificationBuilderWithDetail saying(String format, Object... args) {
      return new NotificationBuilderWithDetail(AlertKey.of(arg), format.formatted(args));
    }
  }

  public record NotificationBuilderWithDetail(AlertKey zArg1, String zArg2, Object... zArgs2) {
    public Alert withDebugInfo(Object... debugInfo) {
      return new Alert(zArg1, zArg2.formatted(zArgs2), debugInfo);
    }

    public void send(AdminAlertSender sender) {
      sender.send(withDebugInfo());
    }
  }

  public static NotificationBuilder builder() {
    return new NotificationBuilder();
  }

  public record NotificationBuilder() {
    public NotificationBuilderWithTopic about(String topic, Object... args) {
      return new NotificationBuilderWithTopic(topic.formatted(args));
    }

    public NotificationBuilderWithTopic about(AlertKey topic) {
      return new NotificationBuilderWithTopic(topic.value());
    }
  }

  public void send(AdminAlertSender sender) {
    sender.send(this);
  }
}
