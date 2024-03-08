package com.kooptick.jooptick.tool;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class ToolFlagz {
  @FlagInfo(name = "key", help = "The API key or UUID whose data to fetch")
  static final Flag<String> API_KEY = Flagz.valueOf("").withValidator(s -> !s.isBlank());

  @FlagInfo(name = "kooptian", help = "the kooptian whose data to import")
  static final Flag<String> KOOPTIAN = Flagz.valueOf("mb@kooptick.com");
}
