package com.kooptick.jooptick.alert;

import com.google.inject.AbstractModule;
import com.google.inject.TypeLiteral;

public final class AlertModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(new TypeLiteral<AdminAlertSender>() {}).to(AdminAlertSender.class);
  }
}
