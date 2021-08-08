package com.kooptick.jooptick.alert;

import com.kooptick.jooptick.entity.Kooptian;
import com.worthworth.scaffold.common.alert.entity.Alert;

public final class Alerts {
  private Alerts() {}

  public static Alert.NotificationBuilder<Kooptian> builder() {
    return new Alert.NotificationBuilder<>();
  }
}
