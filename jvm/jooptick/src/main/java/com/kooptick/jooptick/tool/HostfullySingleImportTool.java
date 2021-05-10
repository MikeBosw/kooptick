package com.kooptick.jooptick.tool;

import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.event.ImportTerminated;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.integration.ImportRequest;
import com.kooptick.jooptick.entity.integration.ImportRequestId;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.entity.integration.ImportTask;
import com.kooptick.jooptick.entity.integration.ImportTasklet;
import com.kooptick.jooptick.hostfully.HostfullyIntegrationStepper;
import com.kooptick.jooptick.integration.JooptickImportExecutor;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.EnvFlagz;
import com.worthworth.scaffold.common.error.RateLimitException;
import com.worthworth.scaffold.common.flags.Flags;
import com.worthworth.scaffold.common.logging.Logging;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.logging.Level;
import org.flagz.Flag;
import org.flagz.Flagz;

final class HostfullySingleImportTool {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final Flag<Boolean> SINGLE_THREADED = Flagz.valueOf(false);
  private volatile ImportTask result;

  public static void main(String[] args)
      throws RateLimitException, IOException, InterruptedException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    var ktdb = injector.getInstance(Ktdb.class);
    var kooptian = ktdb.findKooptian("mb@kooptick.com").orElseThrow();
    var request =
        new ImportRequest(
            new ImportRequestId(new UUID(0, 0)),
            Instant.now(),
            kooptian,
            Vendor.HOSTFULLY,
            Optional.of(new HostfullyCredentials(ToolFlagz.API_KEY.get())));
    try {
      ktdb.admin().createRequest(request);
      ImportTask task;
      if (SINGLE_THREADED.get()) {
        task = new HostfullySingleImportTool().runSingleThreaded(request);
      } else {
        task = new HostfullySingleImportTool().runMultiThreaded();
      }
      Path out = Path.of("./single-import-%s.json.secret".formatted(System.currentTimeMillis()));
      System.out.println("printing single import to " + out.toAbsolutePath());
      Files.writeString(out, new Gson().toJson(task.importState()));
    } finally {
      ktdb.admin().destroyRequestIfPresent(request);
    }
  }

  @Subscribe
  void handleImportTermination(ImportTerminated event) {
    this.result = event.task();
  }

  @SuppressWarnings("BusyWait")
  private ImportTask runMultiThreaded() throws InterruptedException {
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    EventBus bus = injector.getInstance(EventBus.class);
    bus.register(this);
    JooptickImportExecutor scheduler = injector.getInstance(JooptickImportExecutor.class);
    scheduler.start();
    while (this.result == null) {
      Thread.sleep(10);
    }
    scheduler.stop();
    return this.result;
  }

  private ImportTask runSingleThreaded(ImportRequest request) throws RateLimitException {
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    var stepper = injector.getInstance(HostfullyIntegrationStepper.class);
    var state =
        ImportState.blank(
            request.id(),
            Vendor.HOSTFULLY,
            request.credentialsHostfully().orElseThrow().apiKey(),
            Instant.now());
    var task =
        new ImportTask(request, state, ImportTask.VendorFetchHint.WITH_FETCH)
            .withAvailability(ImportTask.TaskAvailability.CLAIMED)
            .withImportState(state.withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.IN_PROGRESS));
    var gson = new Gson();
    while (task.importState().status() != ImportStatus.TERMINATED) {
      var steps = stepper.getNextSteps(task);
      var newTask = task;
      for (ImportTasklet step : steps) {
        newTask = task.withImportState(step.step().prepareTransformation().transform(task));
        logger.atFiner().log("old task: %s", gson.toJson(task));
        logger.atFiner().log("new task: %s", gson.toJson(newTask));
      }
      task = newTask;
    }
    return task;
  }
}
