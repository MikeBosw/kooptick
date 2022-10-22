package com.worthworth.scaffold.common.flags;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.worthworth.scaffold.common.flags.FlagsSupport.AbstractEnvVar;
import com.worthworth.scaffold.common.flags.FlagsSupport.EnvVarBuilder;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.flagz.Flagz;

/** A utility for parsing any flags passed in as command-line arguments. */
public final class Flags {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Queue<AbstractEnvVar<?>> envVars = new ConcurrentLinkedQueue<>();

  private Flags() {}

  public static EnvVarBuilder env(String name) {
    return new EnvVarBuilder(name, Flags::watchEnvVar);
  }

  private static void watchEnvVar(AbstractEnvVar<?> envVar) {
    envVars.add(envVar);
  }

  public static void initFlagz(String[] args) {
    String thisPkg = Flags.class.getPackage().getName();
    String flagPkg = thisPkg.substring(0, thisPkg.lastIndexOf("."));
    Flagz.parse(args, ImmutableList.of(flagPkg), ImmutableSet.of());
    ImmutableList<AbstractEnvVar<?>> invalid =
        envVars.stream()
            .filter(
                var -> {
                  try {
                    var.get();
                    return false;
                  } catch (Exception e) {
                    logger.atSevere().withCause(e).log(
                        "env var \"%s\" is poorly defined; cannot parse as %s: %s",
                        var.name(), var.type().getSimpleName(), System.getenv(var.name()));
                    return true;
                  }
                })
            .collect(toImmutableList());
    checkState(invalid.isEmpty(), "one or more env-defined flags were invalid: %s", invalid);
  }
}
