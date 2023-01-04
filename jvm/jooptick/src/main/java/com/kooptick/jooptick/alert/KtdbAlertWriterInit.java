package com.kooptick.jooptick.alert;

import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class KtdbAlertWriterInit {
  private final KtdbAlertWriter writer;

  @Inject
  KtdbAlertWriterInit(KtdbAlertWriter writer) {
    this.writer = writer;
  }

  public void init() {
    writer.init();
  }
}
