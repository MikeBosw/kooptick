package com.kooptick.jooptick.alert;

import com.google.inject.AbstractModule;
import com.google.inject.TypeLiteral;
import com.kooptick.jooptick.entity.Kooptian;

public final class AlertModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(new TypeLiteral<
            com.worthworth.scaffold.common.alert.admin.AdminAlertSender<Kooptian>>() {})
        .to(AdminAlertSender.class);
  }
}
