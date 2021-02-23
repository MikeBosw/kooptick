package com.kooptick.jooptick.integration;

import java.util.UUID;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class SchedulerFlagz {
  @FlagInfo(
      name = "one_off",
      help = "whether to run in one-off mode: refresh a single Kooptian's data once, then exit")
  static final Flag<Boolean> ONE_OFF_RUN = Flagz.valueOf(false);

  @FlagInfo(name = "refresh_request_id", help = "the id of the refresh request to service")
  static final Flag<String> REFRESH_REQUEST_ID =
      Flagz.valueOf("").withValidator(s -> s.isEmpty() || !UUID.fromString(s).toString().isEmpty());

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
