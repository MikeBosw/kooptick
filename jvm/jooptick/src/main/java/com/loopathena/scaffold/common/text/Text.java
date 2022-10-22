package com.loopathena.scaffold.common.text;

import java.util.regex.Pattern;

public final class Text {
  private static final Pattern EMAIL_PATTERN =
      Pattern.compile(
          "^(?=.{1,128}@)[a-z0-9_-]+(\\.[a-z0-9_-]+)*@[^-][a-z0-9-]+(\\.[a-z0-9-]+)*(\\.[a-z]{2,})$");

  private Text() {}

  /** Verifies that the given string matches an email pattern. */
  public static boolean isEmail(String string) {
    return EMAIL_PATTERN.matcher(string.toLowerCase()).matches();
  }
}
