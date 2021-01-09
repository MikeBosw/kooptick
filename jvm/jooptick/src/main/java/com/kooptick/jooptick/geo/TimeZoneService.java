package com.kooptick.jooptick.geo;

import static com.google.common.base.Preconditions.checkState;

import com.google.common.flogger.FluentLogger;
import com.google.maps.GeoApiContext;
import com.google.maps.TimeZoneApi;
import com.google.maps.errors.ApiException;
import com.google.maps.model.LatLng;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.worthworth.scaffold.common.Env;
import java.io.IOException;
import java.time.ZoneId;
import java.util.Optional;
import java.util.TimeZone;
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

  @Inject
  TimeZoneService(Ktdb ktdb, Keychain keychain, Env env) {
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
  }

  public Optional<TimeZone> getTimeZone(double lat, double lng) {
    if (env == Env.TEST) {
      logger.atInfo().log("not fetching time zone for %s, %s because env is %s", lat, lng, env);
      return Optional.empty();
    }
    if (env != Env.PROD && !HARD_CODED_TIME_ZONE_ID.get().isBlank()) {
      return Optional.of(TimeZone.getTimeZone(ZoneId.of(HARD_CODED_TIME_ZONE_ID.get())));
    }
    var timeZoneFromDb = ktdb.getTimeZoneId(lat, lng).map(TimeZone::getTimeZone);
    if (timeZoneFromDb.isPresent()) {
      return timeZoneFromDb;
    }
    try {
      var timeZoneFromGoogle = getTimeZoneFromGoogle(lat, lng);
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
}
