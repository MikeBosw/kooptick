package com.kooptick.fick.common;

import java.util.Arrays;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

public final class EnvFlagz {

  @FlagInfo(name = "env", help = "One of: PROD, DEV, TEST")
  private static final Flag<String> ENV_FLAG =
      Flagz.valueOf("PROD")
          .withValidator(
              s -> Arrays.stream(Env.values()).map(Env::name).anyMatch(s::equalsIgnoreCase));

  public static final Env ENV = Env.valueOf(ENV_FLAG.get());

  private EnvFlagz() {}
}
