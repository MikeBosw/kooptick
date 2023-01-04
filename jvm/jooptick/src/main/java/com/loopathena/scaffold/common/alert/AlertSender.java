package com.loopathena.scaffold.common.alert;

import com.loopathena.scaffold.common.alert.entity.Alert;

public interface AlertSender {
  void send(Alert alert);
}
