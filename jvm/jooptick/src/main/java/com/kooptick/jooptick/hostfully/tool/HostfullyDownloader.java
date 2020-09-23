package com.kooptick.jooptick.hostfully.tool;

import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.bootstrap.Flags;
import com.kooptick.jooptick.bootstrap.Modules;
import com.kooptick.jooptick.common.EnvFlagz;
import com.kooptick.jooptick.common.error.RateLimitException;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.hostfully.HostfullyHttp;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

final class HostfullyDownloader {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  @FlagInfo(name = "uri", help = "The URI to fetch, starting with a \"/\"")
  private static final Flag<String> URI = Flagz.valueOf("").withValidator(s -> s.startsWith("/"));

  @FlagInfo(name = "key", help = "The URI to fetch, starting with a \"/\"")
  private static final Flag<String> API_KEY = Flagz.valueOf("").withValidator(s -> !s.isBlank());

  @FlagInfo(name = "out", help = "The URI to fetch, starting with a \"/\"")
  private static final Flag<String> OUT = Flagz.valueOf("").withValidator(s -> !s.isBlank());

  public static void main(String[] args) throws RateLimitException, IOException {
    Flags.initFlagz(args);
    logger.atInfo().log("running downloader with uri=%s, out=%s", URI.get(), OUT.get());
    var http = Modules.injector(EnvFlagz.env()).getInstance(HostfullyHttp.class);
    var result = http.get(URI.get(), new HostfullyCredentials(API_KEY.get()));
    logger.atInfo().log("writing result to %s:\n%s", OUT.get(), result);
    Files.writeString(Path.of(OUT.get()), result.toString());
  }
}
