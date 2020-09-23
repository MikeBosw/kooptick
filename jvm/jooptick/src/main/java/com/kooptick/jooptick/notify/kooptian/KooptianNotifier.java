package com.kooptick.jooptick.notify.kooptian;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.common.Env;
import com.kooptick.jooptick.entity.Kooptian;

public final class KooptianNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public KooptianNotifier(Env env) {
    checkArgument(env != Env.PROD, "Kooptian notification has not yet been implemented");
  }

  public void tell(Kooptian kooptian, String message) {
    logger.atInfo().log("telling %s: %s", kooptian, message);
  }
}
