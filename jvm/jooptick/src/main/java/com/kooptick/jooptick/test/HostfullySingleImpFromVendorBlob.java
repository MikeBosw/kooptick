package com.kooptick.jooptick.test;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableList;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyImpBlob;
import com.kooptick.jooptick.entity.imp.ImpAttempt;
import com.kooptick.jooptick.entity.imp.ImpState;
import com.kooptick.jooptick.entity.imp.ImpStatus;
import com.kooptick.jooptick.entity.imp.ImpSuccess;
import com.kooptick.jooptick.imp.ImpStepperMultiVendor;
import com.kooptick.jooptick.imp.JooptickImpExecutor;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.time.WallClock;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullySingleImpFromVendorBlob {
  private final Ktdb ktdb;
  private final WallClock clock;
  private final Gson gson;
  private final AlertSender alerter;
  private final ImpStepperMultiVendor stepper;

  @Inject
  HostfullySingleImpFromVendorBlob(
      Ktdb ktdb, WallClock clock, Gson gson, AlertSender alerter, ImpStepperMultiVendor stepper) {
    this.ktdb = ktdb;
    this.clock = clock;
    this.gson = gson;
    this.alerter = alerter;
    this.stepper = stepper;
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

  public ImpAttempt.Result runImpFromVendorBlob(IoReader blobSrc, String username)
      throws IOException {
    String json = blobSrc.read();
    HostfullyImpBlob blob = gson.fromJson(json, HostfullyImpBlob.class);
    Kooptian kooptian = ktdb.findKooptian(username).orElseThrow();
    HostfullyCredentials credentials = ktdb.admin().getHostfullyCredentials(kooptian);
    ImpAttempt.Request request = createRequest(kooptian, credentials);
    insertImportRequest(request);
    insertHostfullyBlob(request, blob, kooptian);
    ack(request);
    markAsInProgress(request);
    JooptickImpExecutor executor =
        new JooptickImpExecutor(
            ktdb, clock, alerter, stepper, Duration.ofSeconds(0), Duration.ofSeconds(0), 3);
    try {
      return runUntilDone(executor, request);
    } finally {
      executor.stop();
    }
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

  private ImpAttempt.Result runUntilDone(JooptickImpExecutor executor, ImpAttempt.Request request) {
    executor.start();
    Instant deadline = clock.rightNow().plus(Duration.ofMinutes(30));
    ImpAttempt.Result result;
    try {
      result = executor.runRequest(request.requestId(), deadline);
    } finally {
      new Thread(executor::stop).start();
    }
    return result;
  }
}
