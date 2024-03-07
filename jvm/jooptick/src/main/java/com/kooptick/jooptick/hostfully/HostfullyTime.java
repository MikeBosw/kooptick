package com.kooptick.jooptick.hostfully;


import java.time.*;

public final class HostfullyTime {
  private HostfullyTime() {}

  public static Instant parseChrono(ZoneId zoneId, String chrono) {
    if (chrono.strip().contains(" ")) {
      String[] parts = chrono.strip().split(" ");
      if (parts.length != 2) {
        throw new IllegalArgumentException(
            "expected either \"YYYY-MM-DD\" or \"YYYY-MM-DD HH:mm\" format, got: %s"
                .formatted(chrono));
      }
      return ZonedDateTime.of(LocalDate.parse(parts[0]).atTime(LocalTime.parse(parts[1])), zoneId)
          .toInstant();
    } else {
      return ZonedDateTime.of(LocalDate.parse(chrono).atTime(LocalTime.NOON), zoneId).toInstant();
    }
  }
}
