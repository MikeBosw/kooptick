package com.loopathena.scaffold.common.text;

import com.google.common.base.CaseFormat;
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

  /** Converts a String in lower-camel case to lower-snake case. */
  public static String lowerSnakeToCamel(String string) {
    return CaseFormat.LOWER_UNDERSCORE.to(CaseFormat.LOWER_CAMEL, string);
  }

  /** Converts the very first character to uppercase. */
  public static String toSentenceCase(String string) {
    if (string.length() <= 1) {
      return string.toUpperCase();
    }
    return string.substring(0, 1).toUpperCase() + string.substring(1);
  }
}
