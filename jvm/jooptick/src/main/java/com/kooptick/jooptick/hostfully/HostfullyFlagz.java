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

  private HostfullyFlagz() {}
}
