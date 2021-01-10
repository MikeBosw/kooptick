package com.kooptick.jooptick.tool;

import com.kooptick.jooptick.geo.TimeZoneService;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.flags.Flags;
import com.worthworth.scaffold.common.logging.Logging;
import java.util.Optional;
import java.util.TimeZone;
import java.util.logging.Level;

final class TimeZoneDbTool {

  public static void main(String[] args) {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);

    TimeZoneService tzs =
        Modules.injector(Env.PROD, App.CLI_TOOL).getInstance(TimeZoneService.class);
    Optional<TimeZone> tz = tzs.getTimeZone(29.998074, -90.056396);
    System.out.println(tz);
  }
}
