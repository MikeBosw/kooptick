package com.kooptick.jooptick.flagz;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

public final class JooptickFlagz {
  @FlagInfo(name = "ignite", help = "if true, run Jooptick Ignite instead of regular Jooptick")
  public static final Flag<Boolean> IGNITE = Flagz.valueOf(false);
}
