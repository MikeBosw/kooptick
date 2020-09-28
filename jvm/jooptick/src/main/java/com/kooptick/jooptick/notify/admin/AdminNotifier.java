package com.kooptick.jooptick.notify.admin;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import com.worthworth.scaffold.common.Env;
import java.util.Arrays;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class AdminNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Env env;

  @Inject
  AdminNotifier(Env env) {
    checkArgument(env != Env.PROD, "admin notification has not yet been implemented");
    this.env = env;
  }

  public void tell(NotificationKey key, String detail, Object... forLogging) {
    logger.atSevere().log(
        "alerting admin: %s, detail: %s, debug info: %s", key, detail, Arrays.toString(forLogging));
    if (env != Env.PROD) {
      return;
    }
    // for notifications that share a key, their details should be concatenated
    throw new UnsupportedOperationException("Unimplemented method.");
  }
}
