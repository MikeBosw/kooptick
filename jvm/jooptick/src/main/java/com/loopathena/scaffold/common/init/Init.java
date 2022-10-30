package com.loopathena.scaffold.common.init;

import com.loopathena.scaffold.common.Version;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import java.util.logging.Level;

public final class Init {
  private Init() {}

  public static void init(String[] args) {
    init(args, Level.INFO);
  }

  public static void init(String[] args, Level level) {
    Logging.setFormat();
    Logging.setLevel(level);
    Flags.initFlagz(args);
    Version.init();
  }
}
