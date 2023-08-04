package com.kooptick.jooptick.tool;

import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.eventbus.EventBus;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentialsManager;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.imp.JooptickImpExecutor;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.flags.Flags;
import com.loopathena.scaffold.common.logging.Logging;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;
import org.jdbi.v3.core.Jdbi;

/**
 * Example params:
 *
 * <p>--env=dev --key=SECRET --hostfully_recording_dir=~/data/kooptick/http/20220706
 * --use_cached_hostfully_responses --fall_back_to_real_http
 * --fake_time_zone_service_response=America/Chicago
 */
final class HostfullySingleImpTool {
  private static final FluentLogger logger = forEnclosingClass();

  private ImpAttempt.Result runMultiThreaded(ImpAttempt.RequestId requestId, Instant deadline) {
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
    EventBus bus = injector.getInstance(EventBus.class);
    bus.register(this);
    JooptickImpExecutor scheduler = injector.getInstance(JooptickImpExecutor.class);
    scheduler.start();
    ImpAttempt.Result result = scheduler.runRequest(requestId, deadline);
    scheduler.stop();
    return result;
  }

  public static void main(String[] args) throws InterruptedException {
    Logging.setFormat();
    Logging.setLevel(Level.FINE);
    Flags.initFlagz(args);
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
    HostfullyCredentialsManager security = injector.getInstance(HostfullyCredentialsManager.class);
    HostfullyCredentials credentials = security.create(ToolFlagz.API_KEY.get());
    Ktdb ktdb = injector.getInstance(Ktdb.class);
    Jdbi jdbi = injector.getInstance(Jdbi.class);
    while (true) {
      long requests =
          jdbi.withHandle(
              h ->
                  h.createQuery("SELECT COUNT(*) FROM import_request")
                      .map(r -> r.getColumn(1, Long.class))
                      .findOne()
                      .orElseThrow());
      if (requests != 0) {
        break;
      }
      logger.atInfo().atMostEvery(1, TimeUnit.DAYS).log("waiting for request to be inserted");
      Thread.sleep(250);
    }
    Kooptian kooptian = ktdb.findKooptian("mb@kooptick.com").orElseThrow();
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
      Instant deadline = Instant.now().plus(Duration.ofMinutes(15));
      ktdb.of(kooptian)
          .updateAttemptState(
              new ImpAttempt.Update(
                  attemptInit, attemptInit.state().withNewAck(Instant.now(), deadline)));
      ImpAttempt.Result result =
          new HostfullySingleImpTool().runMultiThreaded(attempt.requestId(), deadline);
      Path out = Path.of("./single-import-%s.json.secret".formatted(System.currentTimeMillis()));
      System.out.println("printing single import to " + out.toAbsolutePath());
      Files.writeString(out, injector.getInstance(Gson.class).toJson(result));
    } catch (Exception e) {
      logger.atSevere().withCause(e).log("uh oh");
    } finally {
      ktdb.of(kooptian).deleteAttemptIfPresent(attempt);
    }
  }
}
