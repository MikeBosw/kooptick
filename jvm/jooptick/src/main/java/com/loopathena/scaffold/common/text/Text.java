package com.loopathena.scaffold.common.text;

import com.google.common.base.CaseFormat;
import java.util.Arrays;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

public final class Text {
  private static final Pattern UUID_PATTERN =
      Pattern.compile("^([a-z0-9]){8}-([a-z0-9]){4}-([a-z0-9]){4}-([a-z0-9]){4}-([a-z0-9]){12}$");
  private static final Pattern EMAIL_PATTERN =
      Pattern.compile(
          "^(?=.{1,128}@)[a-z0-9_-]+(\\.[a-z0-9_-]+)*@[^-][a-z0-9-]+(\\.[a-z0-9-]+)*(\\.[a-z]{2,})$");

  private Text() {}

  /** Verifies that the given string matches a UUID pattern. */
  public static boolean isUuid(String string) {
    return UUID_PATTERN.matcher(string.toLowerCase()).matches();
  }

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

  /**
   * Converts the very first character to lowercase unless the second character is uppercase, in
   * which case the string is returned unchanged.
   */
  public static String toMidSentenceCase(String string) {
    if (string.length() <= 1) {
      return string.toLowerCase();
    }
    String secondChar = String.valueOf(string.charAt(1));
    if (secondChar.toUpperCase().equals(secondChar)) {
      return string;
    }
    return string.substring(0, 1).toLowerCase() + string.substring(1);
  }

  public static String linesUpTo(String string, int maxLines) {
    return Arrays.stream(string.split("\n")).limit(maxLines).collect(Collectors.joining("\n"));
  }
}
