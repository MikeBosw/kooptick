package com.kooptick.jooptick.ignite.email;

import java.time.Duration;

final class Constants {
  static final Duration MAX_EMAIL_WAIT = Duration.ofMinutes(10);
  static final String TEMPORARY_OUTAGE = "This email could not be sent due to a temporary outage.";
  static final String EMAIL_SMTP_HOST = "smtp.gmail.com";
  static final Integer EMAIL_SMTP_PORT = 587;
  static final String EMAIL_LOCALHOST = "kooptick.com";
  static final String EMAIL_USERNAME = "service@kooptick.com";

  private Constants() {}
}
