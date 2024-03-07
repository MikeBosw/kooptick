package com.kooptick.jooptick.tool;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.gson.Gson;
import com.google.inject.Inject;
import com.google.inject.Injector;
import com.google.inject.Singleton;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.imp.JooptickImpExecutor;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.modules.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.AppEnvFlagz;
import com.loopathena.scaffold.common.array.Arrays2;
import com.loopathena.scaffold.common.init.Init;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
public final class HostfullySingleImpFromVendorBlobTool {
  @FlagInfo(name = "blob_path", help = "where to find the file containing the Hostfully JSON blob")
  private static final Flag<String> BLOB_PATH = Flagz.valueOf("");

  @FlagInfo(name = "kooptian", help = "the kooptian to use for the import")
  private static final Flag<String> KOOPTIAN = Flagz.valueOf("info@booknola.com");

  private final Ktdb ktdb;
  private final WallClock clock;
  private final JooptickImpExecutor scheduler;
  private final Gson gson;

  @Inject
  HostfullySingleImpFromVendorBlobTool(
      Ktdb ktdb, WallClock clock, JooptickImpExecutor scheduler, Gson gson) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.scheduler = scheduler;
    this.gson = gson;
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
            "--fall_back_to_real_http"));
    Injector injector = Modules.injector(AppEnvFlagz.env(), App.CLI_TOOL);
    var instance = injector.getInstance(HostfullySingleImpFromVendorBlobTool.class);
    instance.run();
  }

  private ImpAttempt.Request createRequest(Kooptian kooptian, HostfullyCredentials credentials) {
    ImpState state = ktdb.of(kooptian).getImpStateHostfully(credentials).orElseThrow();
    return new ImpAttempt.Request(
        new ImpAttempt.RequestId(state.requestId().id()),
        kooptian,
        Vendor.HOSTFULLY,
        Optional.of(credentials),
        ImpAttempt.Origin.IGNITE);
  }

  private void run() throws IOException {
    String json = Files.readString(Path.of(BLOB_PATH.get()));
    HostfullyImpBlob blob = gson.fromJson(json, HostfullyImpBlob.class);
    Kooptian kooptian = ktdb.findKooptian(KOOPTIAN.get()).orElseThrow();
    HostfullyCredentials credentials = ktdb.admin().getHostfullyCredentials(kooptian);
    ImpAttempt.Request request = createRequest(kooptian, credentials);
    insertImportRequest(request);
    insertHostfullyBlob(request, blob, kooptian);
    ack(request);
    markAsInProgress(request);
    ImpAttempt.Result result = runUntilDone(request);
    System.out.printf("imp result: %s%n", result);
  }

  private void markAsInProgress(ImpAttempt.Request request) {
    Kooptian kooptian = request.kooptian();
    ImpAttempt attempt = ktdb.of(kooptian).getImpAttempt(request).orElseThrow();

    ktdb.of(kooptian)
        .updateAttemptState(
            attempt.update(
                s ->
                    s.withNewAck(clock.rightNow(), clock.rightNow().plus(Duration.ofMinutes(30)))));
    checkImpInProgress(kooptian, request.credentialsHostfully().orElseThrow());
  }

  private void ack(ImpAttempt.Request request) {
    ImpAttempt attempt = ktdb.getImpAttempt(request).orElseThrow();
    ktdb.of(request.kooptian())
        .updateAttemptState(
            new ImpAttempt.Update(
                attempt,
                attempt
                    .state()
                    .withNewAck(clock.rightNow(), clock.rightNow().plus(Duration.ofMinutes(3)))));
  }

  private void insertImportRequest(ImpAttempt.Request request) {
    Kooptian kooptian = request.kooptian();
    // first, clear conflicting request data
    ktdb.admin().clearAttempts(kooptian);
    ImmutableList<ImpAttempt> attempts = ktdb.getImpAttempts();
    ktdb.getUnderwayImps()
        .forEach(
            i ->
                ktdb.of(i.request().kooptian())
                    .updateImp(i.state().withTerminalFailure("force-quit", clock.rightNow())));
    attempts.stream()
        .filter(a -> a.request().kooptian().equals(kooptian))
        .forEach(a -> ktdb.of(kooptian).deleteAttemptIfPresent(a));
    // second, insert the request
    boolean ok = ktdb.of(kooptian).insertAttemptRequestUnlessPresent(request);
    checkState(ok, "failed to insert import request");
  }

  private void insertHostfullyBlob(
      ImpAttempt.Request request, HostfullyImpBlob blob, Kooptian kooptian) {
    HostfullyCredentials credentials = request.credentialsHostfully().orElseThrow();
    ImpState state = ktdb.of(kooptian).getImpStateHostfully(credentials).orElseThrow();
    ktdb.of(kooptian)
        .updateImp(
            state
                .withBlobFromHostfully(blob)
                .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.IN_PROGRESS));
  }

  private void checkImpInProgress(Kooptian kooptian, HostfullyCredentials credentials) {
    ImpState state = ktdb.of(kooptian).getImpStateHostfully(credentials).orElseThrow();
    checkState(state.status() == ImpStatus.IN_PROGRESS, "faking of in-progress imp status failed");
  }

  private ImpAttempt.Result runUntilDone(ImpAttempt.Request request) {
    scheduler.start();
    Instant deadline = clock.rightNow().plus(Duration.ofMinutes(30));
    ImpAttempt.Result result;
    try {
      result = scheduler.runRequest(request.requestId(), deadline);
    } finally {
      new Thread(scheduler::stop).start();
    }
    return result;
  }
}
