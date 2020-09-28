package com.kooptick.jooptick.notify.kooptian;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.Kooptian;
import com.worthworth.scaffold.common.Env;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class KooptianNotifier {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @Inject
  KooptianNotifier(Env env) {
    checkArgument(env != Env.PROD, "Kooptian notification has not yet been implemented");
  }

  public void tell(Kooptian kooptian, String message) {
    logger.atInfo().log("telling %s: %s", kooptian, message);
  }
}
