package com.worthworth.scaffold.common.logging;

import static com.google.common.base.Preconditions.checkArgument;

import com.google.common.flogger.FluentLogger;
import java.util.Arrays;
import java.util.logging.Formatter;
import java.util.logging.Level;
import java.util.logging.LogRecord;
import java.util.logging.Logger;
import java.util.logging.SimpleFormatter;

public final class Logging {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String NICE_LINES =
      "%1$tY-%1$tm-%1$td %1$tH:%1$tM:%1$tS.%1$tL %4$s %2$s: %5$s%6$s%n";
  private static final String LOG_FMT_PROPERTY = "java.util.logging.SimpleFormatter.format";

  public static void setLevel(Level level) {
    var kLog = Logger.getLogger(getTopPackages().joined(2));
    kLog.setLevel(level);
    Arrays.stream(kLog.getParent().getHandlers()).forEach(h -> h.setLevel(level));
    Logging.logger.at(level).log("set logging level to %s", level);
  }

  public static void setFormat() {
    Arrays.stream(Logger.getLogger(getTopPackages().joined(2)).getParent().getHandlers())
        .forEach(Logging::setFormat);
  }

  private static void setFormat(java.util.logging.Handler handler) {
    System.setProperty(LOG_FMT_PROPERTY, System.getProperty(LOG_FMT_PROPERTY, NICE_LINES));
    var formatter = new SimpleFormatter();
    var packages = getTopPackages();
    handler.setFormatter(
        new Formatter() {
          @Override
          public String format(LogRecord record) {
            return formatter
                .format(record)
                .replace(" %s.".formatted(packages.joined(3)), " %s.".formatted(packages.terse(3)))
                .replace(" %s.".formatted(packages.joined(2)), " %s.".formatted(packages.terse(2)));
          }
        });
  }

  private static PackagePrefix getTopPackages() {
    var c = Logging.class.getName();
    var level1 = c.substring(0, c.indexOf("."));
    var after1 = c.substring(level1.length() + 1);
    var level2 = after1.substring(0, after1.indexOf("."));
    var after2 = c.substring(level1.length() + level2.length() + 2);
    var level3 = after2.substring(0, after2.indexOf("."));
    return new PackagePrefix(level1, level2, level3);
  }

  private static record PackagePrefix(String level1, String level2, String level3) {
    String joined(int levels) {
      checkArgument(levels == 2 || levels == 3);
      if (levels == 2) {
        return "%s.%s".formatted(level1, level2);
      } else {
        return "%s.%s.%s".formatted(level1, level2, level3);
      }
    }

    String terse(int levels) {
      checkArgument(levels == 2 || levels == 3);
      if (levels == 2) {
        return "%s.%s".formatted(level1.charAt(0), level2.charAt(0));
      } else {
        return "%s.%s.%s".formatted(level1.charAt(0), level2.charAt(0), level3.charAt(0));
      }
    }
  }
}
