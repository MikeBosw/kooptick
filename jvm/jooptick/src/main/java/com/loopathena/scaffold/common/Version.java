package com.loopathena.scaffold.common;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;
import java.util.concurrent.atomic.AtomicReference;

public final class Version {
  private static final FluentLogger logger = forEnclosingClass();

  private Version() {}

  private static final AtomicReference<String> version = new AtomicReference<>();

  public static void init() {
    logger.atInfo().log("running off of commit hash %s", getGitCommit());
  }

  public static String getGitCommit() {
    if (version.get() == null) {
      version.compareAndSet(null, loadGitCommit());
    }
    return version.get();
  }

  private static String loadGitCommit() {
    Properties properties = new Properties();
    InputStream stream = Version.class.getResourceAsStream("version.properties");
    try {
      properties.load(stream);
    } catch (IOException e) {
      logger.atSevere().withCause(e).log("could not load app version");
    }
    Object version = properties.get("GIT_COMMIT");
    return version == null ? "unknown" : version.toString();
  }
}
