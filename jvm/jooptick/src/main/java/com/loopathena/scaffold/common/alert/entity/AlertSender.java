package com.loopathena.scaffold.common.alert.entity;

public interface AlertSender<V> {
  void send(Alert<V> alert);
}
