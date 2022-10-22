package com.loopathena.scaffold.common.flags;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.common.flags.FlagsSupport.AbstractVar;
import com.loopathena.scaffold.common.flags.FlagsSupport.EnvVarBuilder;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import org.flagz.Flagz;

/** A utility for parsing any flags passed in as command-line arguments or as env vars. */
public final class Flags {
  private static final FluentLogger logger = forEnclosingClass();
  private static final Queue<AbstractVar<?>> envVars = new ConcurrentLinkedQueue<>();

  private Flags() {}

  /**
   * The env var API. Example usages:
   *
   * <p>{@code Var foo = Flags.env("FOO").value("foo_val");}
   *
   * <p>{@code Var bar = Flags.env("BAR").value(5.21);}
   *
   * @param name The name of the env var, e.g., SERVICE_URL, SECRET_KEY, MACHINE_IP, etc.
   */
  public static EnvVarBuilder env(String name) {
    return new EnvVarBuilder(name, Flags::watchEnvVar);
  }

  private static void watchEnvVar(AbstractVar<?> envVar) {
    envVars.add(envVar);
  }

  public static void initFlagz(String[] args) {
    String thisPkg = Flags.class.getPackage().getName();
    String flagPkg = thisPkg.substring(0, thisPkg.lastIndexOf("."));
    Flagz.parse(args, ImmutableList.of(flagPkg), ImmutableSet.of());
    ImmutableList<AbstractVar<?>> invalid =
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
