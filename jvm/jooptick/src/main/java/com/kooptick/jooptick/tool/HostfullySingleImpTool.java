package com.kooptick.jooptick.tool;

import com.google.common.eventbus.EventBus;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.kooptick.jooptick.imp.JooptickImpExecutorNew;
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
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.logging.Level;

final class HostfullySingleImpTool {
  private volatile ImpTask result;

  public static void main(String[] args)
      throws RateLimitException, IOException, InterruptedException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    HostfullyCredentials credentials = new HostfullyCredentials(ToolFlagz.API_KEY.get());
    Injector injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    Ktdb ktdb = injector.getInstance(Ktdb.class);
    Kooptian kooptian = ktdb.findKooptian("info@booknola.com").orElseThrow();
    ImpAttempt.RequestId requestId = new ImpAttempt.RequestId(UUID.randomUUID());
    ImpAttempt.Request attempt =
        new ImpAttempt.Request(
            requestId,
            kooptian,
            Vendor.HOSTFULLY,
            Optional.of(credentials),
            ImpAttempt.Origin.IGNITE);
    try {
      ktdb.getUnderwayImps()
          .forEach(
              i ->
                  ktdb.of(i.request().kooptian())
                      .updateImp(i.state().withTerminalFailure("timed out", Instant.now())));
      ktdb.getImpAttempts().stream()
          .filter(a -> a.request().kooptian().equals(kooptian))
          .forEach(a -> ktdb.of(kooptian).deleteAttemptIfPresent(a));
      ktdb.admin().clearAttempts(kooptian);
      if (!ktdb.of(kooptian).insertAttemptRequestUnlessPresent(attempt)) {
        throw new RuntimeException("failed to insert imp request");
      }
      ImpAttempt attemptInit = ktdb.of(kooptian).getImpAttempt(attempt).orElseThrow();
      Instant deadline = Instant.now().plus(Duration.ofMinutes(5));
      ktdb.of(kooptian)
          .updateAttemptState(
              new ImpAttempt.Update(
                  attemptInit, attemptInit.state().withNewAck(Instant.now(), deadline)));
      ImpAttempt.Result result =
          new HostfullySingleImpTool().runMultiThreaded(attempt.requestId(), deadline);
      Path out = Path.of("./single-import-%s.json.secret".formatted(System.currentTimeMillis()));
      System.out.println("printing single import to " + out.toAbsolutePath());
      Files.writeString(out, new Gson().toJson(result));
    } finally {
      ktdb.of(kooptian).deleteAttemptIfPresent(attempt);
    }
  }

  private ImpAttempt.Result runMultiThreaded(ImpAttempt.RequestId requestId, Instant deadline) {
    Injector injector = Modules.injector(EnvFlagz.env(), App.CLI_TOOL);
    EventBus bus = injector.getInstance(EventBus.class);
    bus.register(this);
    JooptickImpExecutorNew scheduler = injector.getInstance(JooptickImpExecutorNew.class);
    scheduler.start();
    ImpAttempt.Result result = scheduler.runRequest(requestId, deadline);
    scheduler.stop();
    return result;
  }
}
