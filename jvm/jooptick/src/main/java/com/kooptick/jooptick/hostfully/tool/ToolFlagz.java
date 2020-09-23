package com.kooptick.jooptick.hostfully.tool;

import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class ToolFlagz {
  @FlagInfo(name = "key", help = "The URI to fetch, starting with a \"/\"")
  static final Flag<String> API_KEY = Flagz.valueOf("").withValidator(s -> !s.isBlank());
}
