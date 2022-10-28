package com.kooptick.jooptick.tool;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.hostfully.HostfullyHttp;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.error.RateLimitException;
import com.loopathena.scaffold.common.flags.Flags;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class HostfullyDownloadTool {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(name = "uri", help = "The URI to fetch, starting with a \"/\"")
  private static final Flag<String> URI = Flagz.valueOf("").withValidator(s -> s.startsWith("/"));

  @FlagInfo(name = "out", help = "The file to which to write the response from Hostfully")
  private static final Flag<String> OUT = Flagz.valueOf("").withValidator(s -> !s.isBlank());

  public static void main(String[] args)
      throws RateLimitException, IOException, InterruptedException {
    Flags.initFlagz(args);
    logger.atInfo().log("running downloader with uri=%s, out=%s", URI.get(), OUT.get());
    var http = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL).getInstance(HostfullyHttp.class);
    var result = http.get(URI.get(), new HostfullyCredentials(ToolFlagz.API_KEY.get()));
    logger.atInfo().log("writing result to %s:\n%s", OUT.get(), result);
    Files.writeString(Path.of(OUT.get()), result.toString());
  }
}
