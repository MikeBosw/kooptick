package com.loopathena.scaffold.common.time;

import java.time.*;

public class Time {
  public static Instant firstInstantOfMonth(Instant instant, ZoneId zone) {
    ZonedDateTime zoned = ZonedDateTime.ofInstant(instant, zone);
    LocalDate firstOfMonth = LocalDate.of(zoned.getYear(), zoned.getMonthValue(), 1);
    return ZonedDateTime.of(firstOfMonth, LocalTime.MIN, zone).toInstant();
  }

  public static Instant lastInstantOfMonth(Instant instant, ZoneId zone) {
    ZonedDateTime zoned = ZonedDateTime.ofInstant(instant, zone);
    LocalDate firstOfMonth = LocalDate.of(zoned.getYear(), zoned.getMonthValue(), 1);
    return ZonedDateTime.of(firstOfMonth, LocalTime.MAX, zone).toInstant();
  }

  public static ComparableDuration is(Duration duration) {
    return new ComparableDuration(duration);
  }

  public record ComparableDuration(Duration duration) {
    public boolean longerThan(Duration other) {
      return duration.compareTo(other) > 0;
    }

    public boolean shorterThan(Duration other) {
      return duration.compareTo(other) < 0;
    }
  }
}
