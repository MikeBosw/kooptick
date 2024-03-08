package com.kooptick.jooptick.tool;

import static com.kooptick.jooptick.tool.ToolFlagz.KOOPTIAN;

import com.google.inject.Inject;
import com.google.inject.Injector;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.modules.Modules;
import com.kooptick.jooptick.test.HostfullySingleImpFromVendorBlob;
import com.kooptick.jooptick.test.IoReader;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.array.Arrays2;
import com.loopathena.scaffold.common.init.Init;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;
import java.util.logging.Level;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
public final class HostfullySingleImpFromVendorBlobTool {
  @FlagInfo(name = "blob_path", help = "where to find the file containing the Hostfully JSON blob")
  private static final Flag<String> BLOB_PATH = Flagz.valueOf("");

  private final HostfullySingleImpFromVendorBlob runner;

  @Inject
  HostfullySingleImpFromVendorBlobTool(HostfullySingleImpFromVendorBlob runner) {
    this.runner = runner;
  }

  public static void main(String[] args) throws IOException {
    Init.init(
        Arrays2.concat(
            String[]::new,
            args,
            "--fake_time_zone_service_response=America/Chicago",
            "--use_cached_hostfully_responses",
            "--hostfully_recording_dir=/tmp/garbage",
            "--imp_tasklet_runner_count=1",
            "--fall_back_to_real_http"),
        Level.INFO,
        Optional.empty());
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
    var instance = injector.getInstance(HostfullySingleImpFromVendorBlobTool.class);
    instance.run();
  }

  private void run() throws IOException {
    IoReader src = () -> Files.readString(Path.of(BLOB_PATH.get()));
    ImpAttempt.Result result = runner.runImpFromVendorBlob(src, KOOPTIAN.get());
    System.out.printf("imp result: %s%n", result);
  }
}
