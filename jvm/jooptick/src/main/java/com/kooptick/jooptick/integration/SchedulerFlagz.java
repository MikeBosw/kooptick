package com.kooptick.jooptick.integration;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class SchedulerFlagz {
  @FlagInfo(
      name = "import_rerun_interval_minutes",
      help =
          "How many minutes to wait between the completion of the last import rerun "
              + "and the beginning of the next one, for a single Kooptian.")
  static final Flag<Long> IMPORT_RERUN_INTERVAL_MINUTES = Flagz.valueOf(1L);

  @FlagInfo(
      name = "hostfully_refresh_interval_minutes",
      help =
          "How many minutes to wait between the completion of the last Hostfully data refresh "
              + "and the beginning of the next one, for a single API key.")
  static final Flag<Long> HOSTFULLY_REFRESH_INTERVAL_MINUTES = Flagz.valueOf(15L);

  private SchedulerFlagz() {}
}
