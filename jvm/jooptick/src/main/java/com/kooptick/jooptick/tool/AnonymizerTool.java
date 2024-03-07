package com.kooptick.jooptick.tool;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.demo.HostfullyBlobAnonymizer;
import com.kooptick.jooptick.demo.HostfullyBlobPruner;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.modules.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.logging.Level;
import javax.inject.Inject;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

public class AnonymizerTool {
  @FlagInfo(name = "out-file", help = "where to write the anonymized blob")
  public static final Flag<String> out = Flagz.valueOf("/tmp/anonymized-pruned.json");

  private static final FluentLogger logger = forEnclosingClass();

  private final HostfullyBlobAnonymizer anonymizer;
  private final HostfullyBlobPruner pruner;
  private final Ktdb ktdb;
  private final Gson gson;
  private final WallClock clock;

  @Inject
  AnonymizerTool(
      HostfullyBlobAnonymizer anonymizer,
      HostfullyBlobPruner pruner,
      Ktdb ktdb,
      Gson gson,
      WallClock clock) {
    this.anonymizer = anonymizer;
    this.pruner = pruner;
    this.ktdb = ktdb;
    this.gson = gson;
    this.clock = clock;
  }

  private void run() throws IOException {
    final var kooptian = ktdb.findKooptian("info@booknola.com").orElseThrow();
    final var blob = ktdb.of(kooptian).getHostfullyBlobLatest().orElseThrow();
    final var pruned = pruner.prune(blob, HostfullyBlobPruner.Constraints.modest(clock));
    final var anonymized = anonymizer.anonymize(pruned);
    logger.atInfo().log("writing anonymized blob to --out file %s", out.get());
    Files.write(Paths.get(out.get()), gson.toJson(anonymized).getBytes());
  }

  public static void main(String[] args) throws IOException {
    Logging.setFormat();
    Logging.setLevel(Level.INFO);
    Flags.initFlagz(args);
    Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL).getInstance(AnonymizerTool.class).run();
  }
}
