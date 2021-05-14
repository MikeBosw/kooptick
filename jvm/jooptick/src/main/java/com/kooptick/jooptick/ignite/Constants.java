package com.kooptick.jooptick.ignite;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class Constants {
  @FlagInfo(name = "attempt_timeout_sec", help = "how many seconds each attempt is given to run")
  static final Flag<Integer> ATTEMPT_TIMEOUT_SEC = Flagz.valueOf(90);
}
