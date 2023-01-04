package com.kooptick.jooptick.alert;

import com.google.inject.AbstractModule;
import com.loopathena.scaffold.common.alert.AlertSender;

public final class AlertModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(AlertSender.class).to(KtdbAlertWriter.class);
  }
}
