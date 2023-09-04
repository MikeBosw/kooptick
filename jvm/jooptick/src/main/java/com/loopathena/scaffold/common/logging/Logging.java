package com.loopathena.scaffold.common.logging;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Sets;
import com.google.common.flogger.FluentLogger;
import java.util.Arrays;
import java.util.Optional;
import java.util.logging.*;

public final class Logging {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String NICE_LINES =
      "%1$tY-%1$tm-%1$td %1$tH:%1$tM:%1$tS.%1$tL %4$s %2$s: %5$s%6$s%n";
  private static final String LOG_FMT_PROPERTY = "java.util.logging.SimpleFormatter.format";

  public static void setLevel(Level level, Class<?>... classes) {
    getClassNames(Thread.currentThread().getStackTrace(), classes)
        .forEach(
            clazz -> {
              var kLog = Logger.getLogger(getTopPackages(clazz).joined(2));
              kLog.setLevel(level);
              Arrays.stream(kLog.getParent().getHandlers()).forEach(h -> h.setLevel(level));
            });
    Logging.logger.at(level).log("set logging level to %s", level);
  }

  public static void setFormat(Class<?>... classes) {
    ImmutableSet<String> clazzes = getClassNames(Thread.currentThread().getStackTrace(), classes);
    clazzes.forEach(
        clazz ->
            Arrays.stream(
                    Logger.getLogger(getTopPackages(clazz).joined(2)).getParent().getHandlers())
                .forEach(handler -> setFormat(Optional.empty(), clazzes, handler)));
  }

  public static void setFormat(String prefix, Class<?>... classes) {
    ImmutableSet<String> clazzes = getClassNames(Thread.currentThread().getStackTrace(), classes);
    clazzes.forEach(
        clazz ->
            Arrays.stream(
                    Logger.getLogger(getTopPackages(clazz).joined(2)).getParent().getHandlers())
                .forEach(handler -> setFormat(Optional.of(prefix), clazzes, handler)));
  }

  private static ImmutableSet<String> getClassNames(
      StackTraceElement[] stackTrace, Class<?>[] classes) {
    return ImmutableSet.copyOf(
        Sets.union(
            ImmutableSet.copyOf(classes).stream().map(Class::getName).collect(toImmutableSet()),
            Sets.newHashSet(stackTrace[2].getClassName(), Logging.class.getName())));
  }

  private static void setFormat(
      Optional<String> prefix, ImmutableSet<String> classes, java.util.logging.Handler handler) {
    System.setProperty(
        LOG_FMT_PROPERTY,
        System.getProperty(
            LOG_FMT_PROPERTY,
            prefix.map(p -> "%s %s".formatted(p, NICE_LINES)).orElse(NICE_LINES)));
    var formatter = new SimpleFormatter();
    ImmutableSet<PackagePrefix> prefixes =
        classes.stream().map(Logging::getTopPackages).collect(toImmutableSet());
    handler.setFormatter(
        new Formatter() {
          @Override
          public String format(LogRecord record) {
            String unabbreviated = formatter.format(record);
            for (PackagePrefix pp : prefixes) {
              unabbreviated = pp.shorten(unabbreviated);
            }
            return unabbreviated;
          }
        });
  }

  private static PackagePrefix getTopPackages(String clazz) {
    var level1 = clazz.substring(0, clazz.indexOf("."));
    var after1 = clazz.substring(level1.length() + 1);
    var level2 = after1.substring(0, after1.indexOf("."));
    var after2 = clazz.substring(level1.length() + level2.length() + 2);
    var level3 = after2.substring(0, after2.indexOf("."));
    return new PackagePrefix(level1, level2, level3);
  }

  private record PackagePrefix(String level1, String level2, String level3) {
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

    String shorten(String line) {
      return line.replace(" %s.".formatted(this.joined(3)), " %s.".formatted(this.terse(3)))
          .replace(" %s.".formatted(this.joined(2)), " %s.".formatted(this.terse(2)));
    }
  }
}
