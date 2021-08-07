package com.worthworth.scaffold.common.jdbi;

import static com.google.common.base.Preconditions.checkNotNull;

/**
 * This code is straight-up copy pasta from com.fasterxml.jackson.core:jackson-databind:2.9.10.4.
 *
 * <p>"userName" is translated to "user_name"
 *
 * <p>"UserName" is translated to "user_name"
 *
 * <p>"USER_NAME" is translated to "user_name"
 *
 * <p>"user_name" is translated to "user_name" (unchanged)
 *
 * <p>"user" is translated to "user" (unchanged) "User" is translated to "user"
 *
 * <p>"USER" is translated to "user" "_user" is translated to "user"
 *
 * <p>"_User" is translated to "user"
 *
 * <p>"__user" is translated to "_user" (the first of two underscores was removed)
 *
 * <p>"user__name" is translated to "user__name" (unchanged, with two underscores)
 */
final class SnakeCaseStrategy {
  public String translate(String input) {
    checkNotNull(input);
    int length = input.length();
    StringBuilder result = new StringBuilder(length * 2);
    int resultLength = 0;
    boolean wasPrevTranslated = false;
    for (int i = 0; i < length; i++) {
      char c = input.charAt(i);
      if (i > 0 || c != '_') // skip first starting underscore
      {
        if (Character.isUpperCase(c)) {
          if (!wasPrevTranslated && resultLength > 0 && result.charAt(resultLength - 1) != '_') {
            result.append('_');
            resultLength++;
          }
          c = Character.toLowerCase(c);
          wasPrevTranslated = true;
        } else {
          wasPrevTranslated = false;
        }
        result.append(c);
        resultLength++;
      }
    }
    return resultLength > 0 ? result.toString() : input;
  }
}
