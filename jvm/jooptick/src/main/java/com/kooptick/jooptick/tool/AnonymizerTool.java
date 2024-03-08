package com.kooptick.jooptick.tool;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.hostfully.HostfullyDemoBlobProvider;
import com.kooptick.jooptick.modules.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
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

  private final Gson gson;
  private final HostfullyDemoBlobProvider provider;

  @Inject
  AnonymizerTool(Gson gson, HostfullyDemoBlobProvider provider) {
    this.gson = gson;
    this.provider = provider;
  }

  private void run() throws IOException {
    final var blob = provider.getBlob();
    logger.atInfo().log("writing anonymized blob to --out file %s", out.get());
    Files.write(Paths.get(out.get()), gson.toJson(blob).getBytes());
  }

  public static void main(String[] args) throws IOException {
    Logging.setFormat();
    Logging.setLevel(Level.INFO);
    Flags.initFlagz(args);
    Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL).getInstance(AnonymizerTool.class).run();
  }
}
