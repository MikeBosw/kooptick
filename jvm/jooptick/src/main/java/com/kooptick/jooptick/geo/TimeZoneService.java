package com.kooptick.jooptick.geo;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Maps;
import com.google.common.collect.Ordering;
import com.google.common.flogger.FluentLogger;
import com.google.maps.GeoApiContext;
import com.google.maps.TimeZoneApi;
import com.google.maps.errors.ApiException;
import com.google.maps.model.LatLng;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.entity.TimeZoneLatLng;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.auth.key.Keychain;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.thread.RateLimit;
import com.loopathena.scaffold.common.thread.RateLimits;
import java.io.IOException;
import java.time.Duration;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.TimeZone;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.flagz.Flag;
import org.flagz.FlagInfo;
import org.flagz.Flagz;

@Singleton
public final class TimeZoneService {
  @FlagInfo(
      name = "fake_time_zone_service_response",
      help =
          "the hard-coded time zone id to use for geo-based time zone lookups instead of actually"
              + " querying the database or Google")
  private static final Flag<String> HARD_CODED_TIME_ZONE_ID = Flagz.valueOf("");

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final AtomicInteger lookups = new AtomicInteger(0);

  private final Ktdb ktdb;
  private final Keychain keychain;
  private final Env env;
  private final ConcurrentMap<Coordinates, TimeZone> cache = Maps.newConcurrentMap();
  private final RateLimit rateLimit;

  private record Coordinates(double lat, double lng) {}

  @Inject
  TimeZoneService(Ktdb ktdb, Keychain keychain, RateLimits rateLimiter, Env env) {
    checkState(
        HARD_CODED_TIME_ZONE_ID.get().isBlank() || env != Env.PROD,
        "cannot specify hard-coded TimeZoneService time zone id in env %s",
        env);
    if (env == Env.PROD) {
      try {
        keychain.getKey(KeyUsage.GOOGLE_TIME_ZONE_API);
      } catch (Exception e) {
        throw new IllegalStateException("must have an API key specified when in %s".formatted(env));
      }
    }
    this.ktdb = ktdb;
    this.keychain = keychain;
    this.env = env;
    rateLimit = rateLimiter.create(Duration.of(1, ChronoUnit.HOURS), 30);
  }

  public Optional<TimeZone> getTimeZone(double lat, double lng) {
    if (env == Env.TEST) {
      logger.atInfo().log("not fetching time zone for %s, %s because env is %s", lat, lng, env);
      return Optional.empty();
    }
    if (env != Env.PROD && !HARD_CODED_TIME_ZONE_ID.get().isBlank()) {
      return Optional.of(TimeZone.getTimeZone(ZoneId.of(HARD_CODED_TIME_ZONE_ID.get())));
    }
    Coordinates coordinates = new Coordinates(lat, lng);
    var timeZoneFromCache = cache.get(coordinates);
    if (timeZoneFromCache != null) {
      return Optional.of(timeZoneFromCache);
    }
    var timeZoneFromDb = ktdb.getTimeZoneId(lat, lng).map(TimeZone::getTimeZone);
    timeZoneFromDb.ifPresent((t) -> cache.put(coordinates, t));
    if (timeZoneFromDb.isPresent()) {
      return timeZoneFromDb;
    }
    if (!rateLimit.tryAcquire()) {
      Optional<Coordinates> nearest =
          cache.keySet().stream()
              .min(
                  (a, b) -> {
                    var distScoreA = Math.pow(a.lat - lat, 2) + Math.pow(a.lng - lng, 2);
                    var distScoreB = Math.pow(b.lat - lat, 2) + Math.pow(b.lng - lng, 2);
                    return Ordering.natural().compare(distScoreA, distScoreB);
                  });
      logger.atWarning().atMostEvery(3, TimeUnit.MINUTES).log(
          "not looking up tz for %s, %s because rate limit was reached; nearest found: %s",
          lat, lng, nearest);
      return Optional.of(
          cache.get(
              nearest.orElseThrow(
                  () ->
                      new RuntimeException(
                          "failed to look up time zone for %s, %s".formatted(lat, lng)))));
    }
    try {
      var timeZoneFromGoogle = getTimeZoneFromGoogle(lat, lng);
      TimeZone previous = cache.putIfAbsent(coordinates, timeZoneFromGoogle);
      if (previous != null) {
        return Optional.of(previous);
      }
      ktdb.storeTimeZoneId(timeZoneFromGoogle.toZoneId(), lat, lng);
      return Optional.of(timeZoneFromGoogle);
    } catch (ApiException | InterruptedException | IOException e) {
      logger.atSevere().withCause(e).log(
          "Google Maps Time Zone API returned an error for (%s, %s)", lat, lng);
      return Optional.empty();
    }
  }

  private TimeZone getTimeZoneFromGoogle(double lat, double lng)
      throws ApiException, InterruptedException, IOException {
    logger.atInfo().log("Google Maps timezone lookups: %s", lookups.incrementAndGet());
    return TimeZoneApi.getTimeZone(
            new GeoApiContext.Builder()
                .apiKey(keychain.getKey(KeyUsage.GOOGLE_TIME_ZONE_API).toString())
                .connectTimeout(3, TimeUnit.SECONDS)
                .maxRetries(3)
                .build(),
            new LatLng(lat, lng))
        .await();
  }

  public void init() {
    ImmutableSet<TimeZoneLatLng> timeZones = ktdb.getTimeZones();
    timeZones.forEach(
        tzLatLng ->
            cache.putIfAbsent(
                new Coordinates(tzLatLng.lat(), tzLatLng.lng()),
                TimeZone.getTimeZone(tzLatLng.value())));
    logger.atInfo().log("coordinates + time zones loaded from db: %s", timeZones.size());
    double lat = 29.998074;
    double lng = -90.056396;
    var tz1 = getTimeZone(lat, lng).map(TimeZone::toZoneId);
    var tz2 = getTimeZone(lat, lng).map(TimeZone::toZoneId);
    logger.atInfo().log("time zone at %s, %s was first %s, then %s", lat, lng, tz1, tz2);
  }
}
