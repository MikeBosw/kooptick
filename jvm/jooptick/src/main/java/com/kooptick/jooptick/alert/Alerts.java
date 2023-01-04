package com.kooptick.jooptick.alert;

import com.loopathena.scaffold.common.alert.entity.Alert;

public final class Alerts {
  private Alerts() {}

  public static Alert.NotificationBuilder builder() {
    return Alert.builder();
  }
}
