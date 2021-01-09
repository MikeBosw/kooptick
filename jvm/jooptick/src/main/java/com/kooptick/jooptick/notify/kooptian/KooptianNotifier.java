package com.kooptick.jooptick.notify.kooptian;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import javax.inject.Singleton;

@Singleton
public final class KooptianNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  public void tell(Kooptian kooptian, String message) {
    logger.atInfo().log("would tell Kooptian %s: %s", kooptian, message);
  }
}
