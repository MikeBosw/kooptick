package com.loopathena.scaffold.common.alert;

import com.loopathena.scaffold.common.alert.entity.Alert;

public interface AlertSender<V> {
  void send(Alert<V> alert);
}
