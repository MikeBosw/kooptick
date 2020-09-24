package com.kooptick.jooptick.googletz;

import com.google.common.flogger.FluentLogger;
import com.google.maps.GeoApiContext;
import com.google.maps.TimeZoneApi;
import com.google.maps.errors.ApiException;
import com.google.maps.model.LatLng;
import com.kooptick.jooptick.auth.key.KeyUsage;
import com.kooptick.jooptick.auth.key.Keychain;
import com.kooptick.jooptick.common.Env;
import java.io.IOException;
import java.util.Optional;
import java.util.TimeZone;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class GoogleTimeZoneService {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Keychain keychain;
  private final Env env;

  @Inject
  GoogleTimeZoneService(Keychain keychain, Env env) {
    this.keychain = keychain;
    this.env = env;
  }

  public Optional<TimeZone> getTimeZone(double lat, double lng) {
    if (env != Env.PROD) {
      logger.atInfo().log("not fetching time zone for %s, %s because env is %s", lat, lng, env);
      return Optional.empty();
    }
    try {
      return Optional.of(
          TimeZoneApi.getTimeZone(
                  new GeoApiContext.Builder()
                      .apiKey(keychain.getKey(KeyUsage.GOOGLE_TIME_ZONE_API).toString())
                      .build(),
                  new LatLng(lng, lat))
              .await());
    } catch (ApiException | InterruptedException | IOException e) {
      logger.atSevere().log("Google Maps Time Zone API returned an error for (%s, %s)", lat, lng);
      return Optional.empty();
    }
  }
}
