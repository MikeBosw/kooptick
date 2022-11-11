package com.kooptick.jooptick.ignite.upload;

import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.BlobStorageUrls;
import com.kooptick.jooptick.entity.BlobStorageUrlsBuilder;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.id.UuidSource;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.thread.Backoff;
import com.loopathena.scaffold.common.thread.Backoff.Backoffs;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.thread.Wait;
import com.loopathena.scaffold.common.time.WallClock;
import com.loopathena.scaffold.google.GoogleCloudStorage;
import java.io.IOException;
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
  private final Gson gson;

  @Inject
  JooptickIgniteBlobStorage(
      Shutdown shutdown,
      Backoffs backoffs,
      RateLimit.Factory rateLimits,
      GoogleCloudStorage storage,
      Ktdb ktdb,
      WallClock clock,
      UuidSource uuids,
      Gson gson) {
    this.loopForPolling =
        Threads.newSingleThreadExecutor("poll for blob URLs to be verified", shutdown);
    this.loopForWorking =
        Threads.newSingleThreadExecutor("verify blob URLs exist, else create", shutdown);
    // do a check on all Kooptians every 30s
    this.backoffForBatch = backoffs.quadratic(rateLimits.create(Duration.ofSeconds(15), 1));
    // cap the number of GCP calls to 2x per second
    this.backoffForSingle = backoffs.quadratic(rateLimits.create(Duration.ofSeconds(1), 2));
    this.gson = gson;
    this.clock = clock;
    this.uuids = uuids;
    this.storage = storage;
    this.ktdb = ktdb;
  }

  public void start() {
    try {
      GoogleCredentials credentials = storage.getCredentials();
      logger.atInfo().log("Google credentials loaded: %s", credentials);
    } catch (IOException e) {
      logger.atSevere().log("will not be able to offer file uploads/downloads: %s", e.getMessage());
      return;
    }
    this.loopForPolling.submit(this::runPollingLoop);
    this.loopForWorking.submit(this::runWorkingLoop);
  }

  private void runPollingLoop() {
    logger.atInfo().log("running polling loop for blob URL verification");
    while (!Thread.currentThread().isInterrupted()) {
      try {
        Wait wait = backoffForBatch.awaitAndTry(this::pollBlobUrlsForVerification);
        if (wait == Wait.INTERRUPTED) {
          break;
        }
      } catch (RuntimeException e) {
        logger.atSevere().withCause(e).log("cannot ensure blob storage URLs exist for Kooptians");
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
      Wait wait;
      try {
        wait = backoffForSingle.awaitAndTry(() -> ensureUrlFor(work.kooptian(), work.blobUrl()));
      } catch (RuntimeException e) {
        logger.atSevere().withCause(e).log("failed to ensure blob URL for %s", work.kooptian);
        continue;
      }
      if (wait == Wait.INTERRUPTED) {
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
    GoogleCloudStorage.PostParams set =
        storage.generatePostParams("kooptick", "kooptick-invoice-logos", kooptian.id().toString());
    URL get =
        storage.generateGetUrl("kooptick", "kooptick-invoice-logos", kooptian.id().toString());
    ktdb.of(kooptian)
        .upsertBlobStorageUrls(
            BlobStorageUrlsBuilder.builder()
                .entityId(urlMaybe.map(BlobStorageUrls::entityId).orElse(uuids.uuid()))
                .kooptian(kooptian)
                .uploadUrl(gson.toJson(set))
                .downloadUrl(get.toString())
                .fileName(urlMaybe.map(BlobStorageUrls::fileName).orElse("logo.jpg"))
                .whenCreated(clock.rightNow())
                .whenExpires(clock.rightNow().plus(Duration.ofDays(3)))
                .build());
  }

  private record KooptianBlobUrl(Kooptian kooptian, Optional<BlobStorageUrls> blobUrl) {}
}
