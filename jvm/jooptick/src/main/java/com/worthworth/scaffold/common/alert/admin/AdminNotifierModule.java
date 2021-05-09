package com.worthworth.scaffold.common.alert.admin;

import com.google.inject.AbstractModule;
import com.worthworth.scaffold.common.alert.admin.entity.AdminAlertSender;

public final class AdminNotifierModule extends AbstractModule {
  @Override
  protected void configure() {
    bind(AdminAlertSender.class).to(AdminNotifier.class);
  }
}
