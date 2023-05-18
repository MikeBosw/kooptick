package com.kooptick.jooptick.ignite.email.constants;

import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;

public final class EmailConstants {
  public static final String SERVICE_EMAIL_ADDRESS = "service@kooptick.com";
  public static final InternetAddress SERVICE_EMAIL = asAddress(SERVICE_EMAIL_ADDRESS);
  public static final InternetAddress NOBODY_EMAIL = asAddress("nobody@kooptick.com");
  public static final InternetAddress HELP_EMAIL = asAddress("help@kooptick.com");
  public static final String EMAIL_HANDLE = "Kooptick Invoices";

  private static InternetAddress asAddress(String email) {
    try {
      return InternetAddress.parse(email)[0];
    } catch (AddressException e) {
      throw new IllegalArgumentException(e);
    }
  }

  private EmailConstants() {}
}
