package com.kooptick.fick.hostfully;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class HostfullyFlagz {
  @FlagInfo(
      name = "hostfully_recording_dir",
      help = "The path to a directory where responses from Hostfully should be recorded.")
  static final Flag<String> HOSTFULLY_RECORDING_DIR = Flagz.valueOf("");

  private HostfullyFlagz() {}
}
