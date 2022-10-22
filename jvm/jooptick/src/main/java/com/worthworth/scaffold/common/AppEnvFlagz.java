package com.worthworth.scaffold.common;

import java.util.Arrays;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

public final class AppEnvFlagz {

  @FlagInfo(name = "env", help = "One of: PROD, DEV, TEST")
  private static final Flag<String> ENV_FLAG =
      Flagz.valueOf("PROD")
          .withValidator(
              s -> Arrays.stream(Env.values()).map(Env::name).anyMatch(s::equalsIgnoreCase));

  public static Env env() {
    return Env.valueOf(ENV_FLAG.get().toUpperCase());
  }

  private AppEnvFlagz() {}
}
