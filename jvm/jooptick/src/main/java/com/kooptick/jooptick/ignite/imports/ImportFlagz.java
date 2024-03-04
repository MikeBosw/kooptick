package com.kooptick.jooptick.ignite.imports;

import java.time.Duration;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class ImportFlagz {
  @FlagInfo(name = "attempt_timeout_sec", help = "how many seconds each attempt is given to run")
  static final Flag<Integer> ATTEMPT_TIMEOUT_SEC = Flagz.valueOf(480);

  // we do 11 hours to ensure that nobody's data is ever older than 12 hours. if we did 12h, then
  // a 10-minute outage (e.g. due to deployment or routine maintenance) could lead to a 24h wait.
  // our SLA is 1 refresh per 24 hours, so we're aiming for 2x that (or a little bit better).
  @FlagInfo(name = "refresh_interval_sec", help = "how many seconds until a refresh attempt is due")
  static final Flag<Long> REFRESH_INTERVAL_SEC = Flagz.valueOf(Duration.ofHours(11).toSeconds());
}
