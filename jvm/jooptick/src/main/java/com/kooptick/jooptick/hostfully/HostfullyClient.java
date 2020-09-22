package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.kooptick.jooptick.common.error.HumanReadableException;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyAgency;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
public final class HostfullyClient {
  private final HostfullyHttp http;

  @Inject
  HostfullyClient(HostfullyHttp http) {
    this.http = http;
  }

  public WithCredentials withCredentials(Kooptian kooptian, HostfullyCredentials credentials) {
    return new WithCredentials(kooptian, credentials);
  }

  public final class WithCredentials {

    private final Kooptian kooptian;
    private final HostfullyCredentials credentials;

    private WithCredentials(Kooptian kooptian, HostfullyCredentials credentials) {
      this.kooptian = kooptian;
      this.credentials = credentials;
    }

    public HostfullyAgency getAgency() throws HostfullyRateLimitException {
      var agencies = http.get("/agencies", credentials).getAsJsonArray();
      if (agencies.size() > 1) {
        throw new HumanReadableException(
            "This Hostfully account has more than one agency. Multi-agency accounts are not yet"
                + " supported. Coming soon!",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      if (agencies.size() == 0) {
        throw new HumanReadableException(
            "This Hostfully account has no agencies.",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      return new HostfullyAgency(agencies.get(0).getAsJsonObject());
    }

    public ImmutableList<HostfullyProperty> getProperties(HostfullyAgency agency)
        throws HostfullyRateLimitException {
      var propertyUids =
          http.get("/properties?agencyUid=%s".formatted(agency.id()), credentials)
              .getAsJsonObject()
              .get("propertiesUids")
              .getAsJsonArray();
      return ImmutableList.copyOf(propertyUids).stream()
          .map(
              uid ->
                  new HostfullyProperty(
                      new HostfullyPropertyId(uid.getAsString()),
                      Optional.empty(),
                      Optional.empty(),
                      Optional.empty(),
                      Optional.empty()))
          .collect(toImmutableList());
    }
  }
}
