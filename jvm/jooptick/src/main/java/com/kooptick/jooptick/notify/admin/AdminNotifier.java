package com.kooptick.jooptick.notify.admin;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import com.worthworth.scaffold.common.Env;
import java.util.Arrays;
import java.util.concurrent.TimeUnit;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class AdminNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Env env;

  @Inject
  AdminNotifier(Env env) {
    this.env = env;
  }

  public void tell(NotificationKey key, String detail, Object... forLogging) {
    logger.atSevere().atMostEvery(1, TimeUnit.MINUTES).log(
        "tell admin: %s, detail: %s, debug info: %s", key, detail, Arrays.toString(forLogging));
    if (env != Env.PROD) {
      return;
    }
    logger.atWarning().atMostEvery(10, TimeUnit.MINUTES).log(
        "admin notification has not yet been implemented! (this message will be infrequent)");
  }
}
