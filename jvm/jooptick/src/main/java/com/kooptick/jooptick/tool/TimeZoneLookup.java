package com.kooptick.jooptick.tool;

import static com.google.common.base.Preconditions.checkState;

import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.common.EnvFlagz;
import com.kooptick.jooptick.common.flags.Flags;
import com.kooptick.jooptick.common.logging.Logging;
import com.kooptick.jooptick.geo.TimeZoneService;
import java.util.logging.Level;

final class TimeZoneLookup {
  public static void main(String[] args) {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    var tzs = Modules.injector(EnvFlagz.env(), App.CLI_TOOL).getInstance(TimeZoneService.class);
    var lat = 29.939545;
    var lng = -90.082031;
    var unfetched = System.currentTimeMillis();
    var tz1 = tzs.getTimeZone(lat, lng);
    var fetched1 = System.currentTimeMillis();
    var tz2 = tzs.getTimeZone(lat, lng);
    var fetched2 = System.currentTimeMillis();
    System.out.printf(
        "time to fetch first: %s, time to fetch second: %s%n",
        fetched1 - unfetched, fetched2 - fetched1);
    checkState(tz1.equals(tz2));
    System.out.printf("timezone: %s%n", tz2.orElseThrow().toZoneId().getId());
  }
}
