package com.kooptick.jooptick.ignite.email.constants;

import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;

public final class EmailConstants {
  public static final InternetAddress SERVICE_EMAIL = asAddress("service@kooptick.com");
  public static final InternetAddress NOBODY_EMAIL = asAddress("nobody@kooptick.com");
  public static final InternetAddress HELP_EMAIL = asAddress("help@kooptick.com");

  private static InternetAddress asAddress(String email) {
    try {
      return InternetAddress.parse(email)[0];
    } catch (AddressException e) {
      throw new IllegalArgumentException(e);
    }
  }

  private EmailConstants() {}
}
