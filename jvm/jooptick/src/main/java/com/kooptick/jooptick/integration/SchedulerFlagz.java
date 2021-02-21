package com.kooptick.jooptick.integration;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class SchedulerFlagz {
  @FlagInfo(
      name = "one_off",
      help = "whether to run in one-off mode, refreshing a single Kooptian's data and then exiting")
  static final Flag<Boolean> ONE_OFF_RUN = Flagz.valueOf(false);

  @FlagInfo(
      name = "for_api_key",
      help =
          "the hex-encoded salted SHA512 of the API key whose integration to run; the salt is "
              + "simply the lowercase name of the vendor as a prefix joined with _, which is to "
              + "say, hostfully_xyz where xyz is the API key.")
  static final Flag<String> FOR_API_KEY = Flagz.valueOf("");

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
