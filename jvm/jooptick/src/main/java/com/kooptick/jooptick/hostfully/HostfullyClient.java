package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Streams;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.hostfully.HostfullyAgency;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.entity.imp.ImpTask;
import com.loopathena.scaffold.common.error.RateLimitException;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyClient {
  private final HostfullyHttp http;

  @Inject
  HostfullyClient(HostfullyMeasuredHttp http) {
    this.http = http;
  }

  public WithCredentials withCredentials(ImpTask task) {
    return withCredentials(
        task.request().kooptian(), task.request().credentialsHostfully().orElseThrow());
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

    public HostfullyAgency getAgency() throws RateLimitException, InterruptedException {
      var agencies = http.get("/agencies", credentials).getAsJsonArray();
      if (agencies.size() > 1) {
        throw new ReadableException(
            "This Hostfully account has more than one agency. Multi-agency accounts are not yet"
                + " supported. Coming soon!",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      if (agencies.size() == 0) {
        throw new ReadableException(
            "This Hostfully account has no agencies.",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      return new HostfullyAgency(agencies.get(0).getAsJsonObject());
    }

    public ImmutableList<HostfullyProperty> getProperties(HostfullyAgency agency)
        throws RateLimitException, InterruptedException {
      var propertyUids =
          http.get(
                  "/properties?agencyUid=%s&limit=1000".formatted(agency.id().value()), credentials)
              .getAsJsonObject()
              .get("propertiesUids")
              .getAsJsonArray();
      return ImmutableList.copyOf(propertyUids).stream()
          .map(uid -> new HostfullyProperty(new HostfullyPropertyId(uid.getAsString())))
          .collect(toImmutableList());
    }

    public ImmutableList<HostfullyLead> getLeads(HostfullyProperty property)
        throws RateLimitException, InterruptedException {
      checkArgument(property.leads().isEmpty());
      var leads =
          http.get("/leads?propertyUid=%s&limit=1000".formatted(property.id().value()), credentials)
              .getAsJsonArray();
      return ImmutableList.copyOf(leads).stream()
          .map(o -> new HostfullyLead(o.getAsJsonObject()))
          .collect(toImmutableList());
    }

    public ImmutableList<HostfullyOrder> getOrders(HostfullyProperty property)
        throws RateLimitException, InterruptedException {
      checkArgument(property.orders().isEmpty());
      var orders =
          http.get(
                  "/orders?propertyUid=%s&limit=1000".formatted(property.id().value()), credentials)
              .getAsJsonArray();
      return ImmutableList.copyOf(orders).stream()
          .map(o -> new HostfullyOrder(o.getAsJsonObject()))
          .collect(toImmutableList());
    }

    public Optional<HostfullyOwner> getOwner(HostfullyProperty property)
        throws RateLimitException, WrongNumberOfOwnersException, InterruptedException {
      checkArgument(property.owner().flatMap(HostfullyOwnerOrNobody::owner).isEmpty());
      var owners =
          http.get("/owners?propertyUid=%s".formatted(property.id().value()), credentials)
              .getAsJsonArray();
      if (owners.size() > 1) {
        throw new WrongNumberOfOwnersException(kooptian, property, owners);
      }
      if (owners.size() == 0) {
        return Optional.empty();
      }
      return Optional.of(new HostfullyOwner(Json.toImmutable(owners.get(0).getAsJsonObject())));
    }

    public HostfullyProperty getPropertyWithBlob(HostfullyProperty property)
        throws RateLimitException, InterruptedException {
      checkArgument(property.blob().isEmpty());
      var blob =
          http.get("/properties/%s".formatted(property.id().value()), credentials)
              .getAsJsonObject();
      return property.withBlob(blob);
    }

    public ImmutableSet<HostfullyOwner> getOwners(HostfullyAgency agency)
        throws RateLimitException, InterruptedException {
      var blob =
          http.get("/owners?agencyUid=%s".formatted(agency.id().value()), credentials)
              .getAsJsonArray();
      return Streams.stream(blob)
          .map(b -> new HostfullyOwner(Json.toImmutable(b.getAsJsonObject())))
          .collect(toImmutableSet());
    }
  }
}
