package com.kooptick.jooptick.hostfully;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class HostfullyFlagz {
  @FlagInfo(
      name = "hostfully_recording_dir",
      help = "The path to a directory where responses from Hostfully should be recorded.")
  static final Flag<String> HOSTFULLY_RECORDING_DIR = Flagz.valueOf("");

  @FlagInfo(
      name = "fall_back_to_real_http",
      help =
          "whether the simulated Hostfully client should fall back to real HTTP when no "
              + "cached response is found on disk")
  static final Flag<Boolean> FALL_BACK_TO_REAL_HTTP = Flagz.valueOf(false);

  @FlagInfo(
      name = "hostfully_sandbox",
      help = "whether Hostfully's sandbox service should be used instead of the real one")
  static final Flag<Boolean> SANDBOX_HOSTFULLY = Flagz.valueOf(false);

  @FlagInfo(name = "max_realties", help = "The maximum number of realties to import. Dev only.")
  static final Flag<Long> MAX_REALTIES = Flagz.valueOf(Long.MAX_VALUE);

  private HostfullyFlagz() {}
}
