package com.kooptick.jooptick.ignite.email;

import java.time.Duration;

final class Constants {
  static final Duration MAX_EMAIL_WAIT = Duration.ofMinutes(10);
  static final String TEMPORARY_OUTAGE = "This email could not be sent due to a temporary outage.";

  private Constants() {}
}
