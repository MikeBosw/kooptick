package com.kooptick.jooptick.hostfully;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Streams;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonElement;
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
import com.loopathena.scaffold.common.alert.AlertSender;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.error.ReadableException;
import com.loopathena.scaffold.common.json.Json;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.eclipse.jetty.http.HttpStatus;

@Singleton
final class HostfullyClientImpl implements HostfullyClient {
  private static final FluentLogger logger = forEnclosingClass();

  private final HostfullyHttp http;
  private final AlertSender alerts;

  @Inject
  HostfullyClientImpl(HostfullyMeasuredHttp http, AlertSender alerts) {
    this.http = http;
    this.alerts = alerts;
  }

  @Override
  public WithCredentials withCredentials(ImpTask task) {
    return withCredentials(
        task.request().kooptian(), task.request().credentialsHostfully().orElseThrow());
  }

  @Override
  public WithCredentials withCredentials(Kooptian kooptian, HostfullyCredentials credentials) {
    return new WithCredentialsImpl(kooptian, credentials);
  }

  final class WithCredentialsImpl implements WithCredentials {

    private final Kooptian kooptian;
    private final HostfullyCredentials credentials;

    private WithCredentialsImpl(Kooptian kooptian, HostfullyCredentials credentials) {
      this.kooptian = kooptian;
      this.credentials = credentials;
    }

    @Override
    public HostfullyAgency getAgency() throws InterruptedException {
      String uri = credentials.agencyUuid().map(uuid -> "/agencies/" + uuid).orElse("/agencies");
      JsonElement response;
      try {
        response = http.get(uri, credentials, OptionsBuilder.builder().failFast(true).build());
      } catch (HostfullyHttpReadableException e) {
        if (e.statusCode() == HttpStatus.UNAUTHORIZED_401
            || e.statusCode() == HttpStatus.FORBIDDEN_403) {
          if (credentials.isUuidIntegration()) {
            Alert.builder()
                .severity(Alert.Severity.WARNING)
                .affecting(kooptian)
                .about("cannot import as integration not enabled in Hostfully for " + kooptian)
                .saying("")
                .send(alerts);
            throw new ReadableException(
                "This Hostfully account has no properties enabled yet.",
                "Could not get agency for %s: %s".formatted(kooptian, e),
                ReadableException.AlertStatus.ALERT_SENT);
          }
        }
        throw e;
      }
      if (credentials.agencyUuid().isPresent()) {
        return new HostfullyAgency(response.getAsJsonObject());
      }
      var agencies = response.getAsJsonArray();
      if (agencies.size() > 1) {
        throw new ReadableException(
            "This Hostfully account has more than one agency. Multi-agency accounts are not yet"
                + " supported. Please enable Kooptick integration in Hostfully and use your "
                + "agency UUID instead of your API key.",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      if (agencies.isEmpty()) {
        throw new ReadableException(
            "This Hostfully account has no agencies.",
            "user %s has %s agencies: %s".formatted(kooptian, agencies.size(), agencies));
      }
      return new HostfullyAgency(agencies.get(0).getAsJsonObject());
    }

    @Override
    public ImmutableList<HostfullyPropertyId> getProperties(HostfullyAgency agency)
        throws InterruptedException {
      var propertyUids =
          http.get(
                  "/properties?agencyUid=%s&limit=1000".formatted(agency.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonObject()
              .get("propertiesUids")
              .getAsJsonArray();
      return ImmutableList.copyOf(propertyUids).stream()
          .map(uid -> new HostfullyPropertyId(uid.getAsString()))
          .collect(toImmutableList());
    }

    @Override
    public ImmutableList<HostfullyLead> getLeads(HostfullyProperty property)
        throws InterruptedException {
      checkArgument(property.leads().notYetFetched());
      var leads =
          http.get(
                  "/leads?propertyUid=%s&limit=1000".formatted(property.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonArray();
      return ImmutableList.copyOf(leads).stream()
          .filter(
              o -> {
                boolean valid = HostfullyLead.isValid(o.getAsJsonObject());
                if (!valid) {
                  logger.atWarning().log(
                      "blob for Hostfully lead for property %s is missing key info, ignoring: %s",
                      property.id(), o);
                }
                return valid;
              })
          .map(o -> new HostfullyLead(o.getAsJsonObject()))
          .collect(toImmutableList());
    }

    @Override
    public ImmutableList<HostfullyOrder> getOrders(HostfullyProperty property)
        throws InterruptedException {
      checkArgument(property.orders().notYetFetched());
      var orders =
          http.get(
                  "/orders?propertyUid=%s&limit=1000".formatted(property.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonArray();
      return ImmutableList.copyOf(orders).stream()
          .filter(
              o -> {
                boolean valid = HostfullyOrder.isValid(o.getAsJsonObject());
                if (!valid) {
                  logger.atWarning().log(
                      "blob for Hostfully order for property %s is missing key info, ignoring: %s",
                      property.id(), o);
                }
                return valid;
              })
          .map(o -> new HostfullyOrder(o.getAsJsonObject()))
          .collect(toImmutableList());
    }

    @Override
    public Optional<HostfullyOwner> getOwner(HostfullyProperty property)
        throws WrongNumberOfOwnersException, InterruptedException {
      checkArgument(property.owner().flatMap(HostfullyOwnerOrNobody::owner).isEmpty());
      var owners =
          http.get(
                  "/owners?propertyUid=%s".formatted(property.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonArray();
      if (owners.size() > 1) {
        throw new WrongNumberOfOwnersException(kooptian, property, owners);
      }
      if (owners.isEmpty()) {
        return Optional.empty();
      }
      return Optional.of(new HostfullyOwner(Json.toImmutable(owners.get(0).getAsJsonObject())));
    }

    @Override
    public HostfullyProperty getPropertyWithBlob(HostfullyProperty property)
        throws InterruptedException {
      checkArgument(property.blob().isEmpty());
      var blob =
          http.get(
                  "/properties/%s".formatted(property.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonObject();
      return property.withBlob(blob);
    }

    @Override
    public ImmutableSet<HostfullyOwner> getOwners(HostfullyAgency agency)
        throws InterruptedException {
      var blob =
          http.get(
                  "/owners?agencyUid=%s".formatted(agency.id().value()),
                  credentials,
                  HostfullyHttp.Options.DEFAULT)
              .getAsJsonArray();
      return Streams.stream(blob)
          .map(b -> new HostfullyOwner(Json.toImmutable(b.getAsJsonObject())))
          .collect(toImmutableSet());
    }
  }
}
