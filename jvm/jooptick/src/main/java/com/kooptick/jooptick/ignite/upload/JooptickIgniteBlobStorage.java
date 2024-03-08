package com.kooptick.jooptick.ignite.upload;

import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.common.flogger.FluentLogger;
import com.kooptick.jooptick.entity.BlobStorageUrls;
import com.kooptick.jooptick.entity.BlobStorageUrlsBuilder;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.auth.google.GcpAuth;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.id.UuidSource;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.Backoffs;
import com.loopathena.scaffold.common.thread.RateLimits;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import com.loopathena.scaffold.storage.GoogleCloudStorage;
import java.net.URL;
import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.BlockingDeque;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingDeque;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class JooptickIgniteBlobStorage {
  private static final FluentLogger logger = forEnclosingClass();

  private final BlockingDeque<KooptianBlobUrl> work = new LinkedBlockingDeque<>();
  private final ExecutorService loopForPolling;
  private final ExecutorService loopForWorking;
  private final Backoff backoffForBatch;
  private final Backoff backoffForSingle;
  private final GoogleCloudStorage storage;
  private final Ktdb ktdb;
  private final WallClock clock;
  private final UuidSource uuids;
  private final GcpAuth auth;
  private final Env env;

  @Inject
  JooptickIgniteBlobStorage(
      Shutdown shutdown,
      Backoffs backoffs,
      RateLimits rateLimits,
      GoogleCloudStorage storage,
      Ktdb ktdb,
      WallClock clock,
      UuidSource uuids,
      GcpAuth auth,
      Env env) {
    this.loopForPolling =
        Threads.newSingleThreadExecutor("poll for blob URLs to be verified", shutdown);
    this.loopForWorking =
        Threads.newSingleThreadExecutor("verify blob URLs exist, else create", shutdown);
    this.env = env;
    // do a check on all Kooptians every 15 minutes
    this.backoffForBatch = backoffs.quadratic(rateLimits.create(Duration.ofMinutes(15), 1), logger);
    // cap the number of GCP calls to 2x per second
    this.backoffForSingle = backoffs.quadratic(rateLimits.create(Duration.ofSeconds(1), 4), logger);
    this.clock = clock;
    this.uuids = uuids;
    this.storage = storage;
    this.ktdb = ktdb;
    this.auth = auth;
  }

  public void start() {
    if (env != Env.PROD) {
      logger.atInfo().log("not in prod, so not generating blob URLs");
      return;
    }
    try {
      GoogleCredentials credentials = auth.credentials();
      logger.atInfo().log("Google credentials loaded: %s", credentials);
    } catch (IllegalStateException e) {
      logger.atSevere().log("will not be able to offer file uploads/downloads: %s", e.getMessage());
      return;
    }
    this.loopForPolling.submit(this::runPollingLoop);
    this.loopForWorking.submit(this::runWorkingLoop);
  }

  private void runPollingLoop() {
    logger.atInfo().log("running polling loop for blob URL verification");
    while (!Thread.currentThread().isInterrupted()) {
      if (backoffForBatch
          .ifFailsDoLog("cannot ensure blob storage URLs exist for Kooptians")
          .returningInterrupt()
          .awaitAndTry(this::pollBlobUrlsForVerification)
          .wasInterrupted()) {
        break;
      }
    }
    logger.atInfo().log("exiting blob URL polling loop because shutting down");
  }

  private void runWorkingLoop() {
    logger.atInfo().log("running work loop for refresh of signed blob URLs");
    while (!Thread.currentThread().isInterrupted()) {
      KooptianBlobUrl work;
      try {
        work = this.work.takeLast();
      } catch (InterruptedException e) {
        break;
      }
      if (backoffForSingle
          .ifFailsDoLog("failed to ensure blob URL for %s", work.kooptian)
          .returningInterrupt()
          .awaitAndTry(() -> ensureUrlFor(work.kooptian(), work.blobUrl()))
          .wasInterrupted()) {
        break;
      }
    }
    logger.atInfo().log("exiting blob URL verification + creation loop because shutting down");
  }

  private void pollBlobUrlsForVerification() {
    var kooptians =
        ktdb.getKooptians().stream().filter(Kooptian::enabled).collect(toImmutableSet());
    var urlByKooptian =
        ktdb.getBlobStorageUrls().stream()
            .collect(toImmutableMap(BlobStorageUrls::kooptian, u -> u));
    for (Kooptian kooptian : kooptians) {
      Optional<BlobStorageUrls> url = Optional.ofNullable(urlByKooptian.get(kooptian));
      work.addLast(new KooptianBlobUrl(kooptian, url));
    }
  }

  private void ensureUrlFor(Kooptian kooptian, Optional<BlobStorageUrls> urlMaybe) {
    if (urlMaybe
        .filter(url -> url.whenExpires().isAfter(clock.rightNow().plus(Duration.ofHours(1))))
        .isPresent()) {
      return;
    }
    logger.atInfo().log("generating blob URLs for %s", kooptian);
    URL set =
        storage.generatePutUrl("kooptick", "kooptick-invoice-logos", kooptian.id().toString());
    URL get =
        storage.generateGetUrl("kooptick", "kooptick-invoice-logos", kooptian.id().toString());
    ktdb.of(kooptian)
        .upsertBlobStorageUrls(
            BlobStorageUrlsBuilder.builder()
                .entityId(urlMaybe.map(BlobStorageUrls::entityId).orElse(uuids.uuid()))
                .kooptian(kooptian)
                .uploadUrl(set.toString())
                .downloadUrl(get.toString())
                .fileName(urlMaybe.map(BlobStorageUrls::fileName).orElse("logo.jpg"))
                .whenCreated(clock.rightNow())
                .whenExpires(clock.rightNow().plus(Duration.ofHours(1)))
                .build());
  }

  private record KooptianBlobUrl(Kooptian kooptian, Optional<BlobStorageUrls> blobUrl) {}
}
