package com.kooptick.jooptick.tool;

import com.google.common.eventbus.EventBus;
import com.google.common.eventbus.Subscribe;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.imp.ImpSpec;
import com.kooptick.jooptick.entity.imp.ImpSpecId;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.entity.imp.ImpTasklet;
import com.kooptick.jooptick.hostfully.HostfullyImpStepper;
import com.kooptick.jooptick.imp.JooptickImpExecutor;
import com.kooptick.jooptick.imp.entity.ImpTerminated;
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

final class HostfullySingleImpTool {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final Flag<Boolean> SINGLE_THREADED = Flagz.valueOf(false);
  private volatile ImpTask result;

  public static void main(String[] args)
      throws RateLimitException, IOException, InterruptedException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    var ktdb = injector.getInstance(Ktdb.class);
    var kooptian = ktdb.findKooptian("mb@kooptick.com").orElseThrow();
    var request =
        new ImpSpec(
            new ImpSpecId(new UUID(0, 0)),
            Instant.now(),
            kooptian,
            Vendor.HOSTFULLY,
            Optional.of(new HostfullyCredentials(ToolFlagz.API_KEY.get())));
    try {
      ktdb.admin().createRequest(request);
      ImpTask task;
      if (SINGLE_THREADED.get()) {
        task = new HostfullySingleImpTool().runSingleThreaded(request);
      } else {
        task = new HostfullySingleImpTool().runMultiThreaded();
      }
      Path out = Path.of("./single-import-%s.json.secret".formatted(System.currentTimeMillis()));
      System.out.println("printing single import to " + out.toAbsolutePath());
      Files.writeString(out, new Gson().toJson(task.impState()));
    } finally {
      ktdb.admin().destroyRequestIfPresent(request);
    }
  }

  @Subscribe
  void handleImportTermination(ImpTerminated event) {
    this.result = event.task();
  }

  @SuppressWarnings("BusyWait")
  private ImpTask runMultiThreaded() throws InterruptedException {
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    EventBus bus = injector.getInstance(EventBus.class);
    bus.register(this);
    JooptickImpExecutor scheduler = injector.getInstance(JooptickImpExecutor.class);
    scheduler.start();
    while (this.result == null) {
      Thread.sleep(10);
    }
    scheduler.stop();
    return this.result;
  }

  private ImpTask runSingleThreaded(ImpSpec request) throws RateLimitException {
    var injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    var stepper = injector.getInstance(HostfullyImpStepper.class);
    var state =
        ImpState.blank(
            request.id(),
            Vendor.HOSTFULLY,
            request.credentialsHostfully().orElseThrow().apiKey(),
            Instant.now());
    var task =
        new ImpTask(request, state, ImpTask.VendorFetchHint.WITH_FETCH)
            .withAvailability(ImpTask.TaskAvailability.CLAIMED)
            .withImportState(state.withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.IN_PROGRESS));
    var gson = new Gson();
    while (task.impState().status() != ImpStatus.TERMINATED) {
      var steps = stepper.getNextSteps(task);
      var newTask = task;
      for (ImpTasklet step : steps) {
        newTask = task.withImportState(step.step().prepareTransformation().transform(task));
        logger.atFiner().log("old task: %s", gson.toJson(task));
        logger.atFiner().log("new task: %s", gson.toJson(newTask));
      }
      task = newTask;
    }
    return task;
  }
}
