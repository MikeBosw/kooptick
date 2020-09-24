package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static java.util.stream.Collectors.joining;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.common.json.Json;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.StreetAddress;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadId;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.geo.TimeZoneService;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.kooptick.jooptick.notify.admin.AdminNotifier;
import com.kooptick.jooptick.notify.admin.entity.NotificationKey;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Optional;
import java.util.TimeZone;
import java.util.UUID;
import java.util.function.Predicate;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyBlobNormalizer {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String NO_MAILING_ADDRESS = "";

  private final Ktdb db;
  private final TimeZoneService timeZoneService;
  private final AdminNotifier adminNotifier;

  @Inject
  HostfullyBlobNormalizer(Ktdb ktdb, TimeZoneService timeZoneService, AdminNotifier adminNotifier) {
    this.db = ktdb;
    this.timeZoneService = timeZoneService;
    this.adminNotifier = adminNotifier;
  }

  private static StreetAddress getStreetAddress(HostfullyProperty property) {
    var blob = property.blob().orElseThrow();
    var address1 = Json.getString(blob, "address1").orElse("");
    var address2 = Json.getString(blob, "address2").orElse("");
    var city = Json.getString(blob, "city").orElse("");
    var state = Json.getString(blob, "state").orElse("");
    var country = Json.getString(blob, "countryCode").orElse("");
    var zip = Json.getString(blob, "postalCode").orElse("");
    var cityStateCountryZip =
        ImmutableList.of(city, state, country, zip).stream()
            .filter(Predicate.not(String::isBlank))
            .collect(joining(", "));
    var lines =
        ImmutableList.of(address1, address2, cityStateCountryZip).stream()
            .filter(Predicate.not(String::isBlank))
            .collect(joining("\n"));
    return new StreetAddress(
        lines,
        address1,
        JsonParser.parseString(
                """
{
  "address1": "%s",
  "address2": "%s",
  "zip": "%s",
  "city": "%s",
  "state": "%s",
  "country": "%s"
}
"""
                    .formatted(address1, address2, zip, city, state, country))
            .getAsJsonObject());
  }

  private static Client toNewClient(HostfullyOwner owner) {
    return new Client(
        UUID.randomUUID(),
        Json.getString(owner.blob(), "firstName").orElse("").trim(),
        Json.getString(owner.blob(), "lastName").orElse("").trim(),
        Json.getString(owner.blob(), "email").orElse("").trim(),
        NO_MAILING_ADDRESS,
        Json.getString(owner.blob(), "phoneNumber").orElse("").trim());
  }

  void migrate(Kooptian kooptian, ImportBlobHostfully blob) {
    ImmutableMap<HostfullyOwner, Client> clientByOwner = toClients(kooptian, blob);
    ImmutableMap<HostfullyProperty, Realty> realtyByProperty =
        toRealties(kooptian, blob, clientByOwner);
    db.of(kooptian).createClientsIfAbsent(clientByOwner);
    db.of(kooptian).createRealtiesIfAbsent(realtyByProperty);
    realtyByProperty.forEach(
        (property, realty) -> {
          ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder =
              toBookings(realty, property);
          db.of(kooptian).createBookingsIfAbsent(realty, bookingByLeadAndOrder);
        });
  }

  private ImmutableMap<HostfullyLeadAndOrder, Booking> toBookings(
      Realty realty, HostfullyProperty property) {
    var orderByLeadId =
        property.orders().orElseThrow().stream()
            .collect(toImmutableMap(HostfullyOrder::leadId, o -> o));
    var leadsWithoutOrders =
        property.leads().orElseThrow().stream()
            .filter(l -> orderByLeadId.get(l.id()) == null)
            .map(HostfullyLead::id)
            .map(HostfullyLeadId::value)
            .collect(toImmutableSet());
    if (!leadsWithoutOrders.isEmpty()) {
      logger.atInfo().log(
          "realty %s has orders (financial info) available for these leads (bookings): %s"
              .formatted(
                  realty,
                  orderByLeadId.keySet().stream()
                      .map(HostfullyLeadId::value)
                      .collect(toImmutableSet())));
      logger.atInfo().log(
          "realty %s has no order (financial info) available for these leads (bookings): %s"
              .formatted(realty, leadsWithoutOrders));
    }
    return property.leads().orElseThrow().stream()
        .map(
            lead ->
                new HostfullyLeadAndOrder(lead, Optional.ofNullable(orderByLeadId.get(lead.id()))))
        .collect(
            toImmutableMap(
                lao -> lao, lao -> toNewBooking(realty.timeZoneId().orElseThrow(), lao)));
  }

  private ImmutableMap<HostfullyProperty, Realty> toRealties(
      Kooptian kooptian,
      ImportBlobHostfully blob,
      ImmutableMap<HostfullyOwner, Client> clientByOwner) {
    ImmutableMap<HostfullyPropertyId, Realty> existing = db.of(kooptian).getRealtiesHostfully();
    return blob.properties().orElseThrow().stream()
        .collect(
            toImmutableMap(
                p -> p,
                p -> existing.getOrDefault(p.id(), toNewRealty(kooptian, p, clientByOwner))));
  }

  private Realty toNewRealty(
      Kooptian kooptian,
      HostfullyProperty property,
      ImmutableMap<HostfullyOwner, Client> clientByOwner) {
    var timeZoneId = getTimeZoneId(property);
    if (timeZoneId.isEmpty()) {
      adminNotifier.tell(
          new NotificationKey(
              "could not determine time zone for %s's property".formatted(kooptian)),
          "" + property,
          property.blob());
    }
    return new Realty(
        UUID.randomUUID(),
        Json.getString(property.blob().orElseThrow(), "name").orElse(""),
        getStreetAddress(property),
        property.owner().flatMap(o -> o.owner().map(clientByOwner::get)),
        timeZoneId);
  }

  private ImmutableMap<HostfullyOwner, Client> toClients(
      Kooptian kooptian, ImportBlobHostfully blob) {
    ImmutableMap<HostfullyOwner, Client> existing = db.of(kooptian).getClientsHostfully();
    return blob.properties().orElseThrow().stream()
        .map(p -> p.owner().orElseThrow())
        .map(HostfullyOwnerOrNobody::owner)
        .filter(Optional::isPresent)
        .map(Optional::orElseThrow)
        .distinct()
        .collect(toImmutableMap(o -> o, o -> existing.getOrDefault(o, toNewClient(o))));
  }

  private Booking toNewBooking(ZoneId zoneId, HostfullyLeadAndOrder leadAndOrder) {
    var checkInStr = Json.getString(leadAndOrder.lead().blob(), "checkInDate").orElseThrow();
    var checkOutStr = Json.getString(leadAndOrder.lead().blob(), "checkOutDate").orElseThrow();
    return new Booking(
        UUID.randomUUID(),
        ZonedDateTime.of(LocalDate.parse(checkInStr).atTime(LocalTime.NOON), zoneId).toInstant(),
        ZonedDateTime.of(LocalDate.parse(checkOutStr).atTime(LocalTime.NOON), zoneId).toInstant());
  }

  private Optional<ZoneId> getTimeZoneId(HostfullyProperty property) {
    var latStr = Json.getString(property.blob().orElseThrow(), "latitude");
    var lngStr = Json.getString(property.blob().orElseThrow(), "longitude");
    if (latStr.isEmpty() || lngStr.isEmpty()) {
      logger.atSevere().log(
          "%s is missing a latitude and/or longitude: (%s, %s)", property, latStr, lngStr);
      return Optional.empty();
    }
    double lat, lng;
    try {
      lat = Double.parseDouble(latStr.get());
      lng = Double.parseDouble(lngStr.get());
    } catch (RuntimeException e) {
      logger.atSevere().withCause(e).log(
          "%s has non-double latitude and/or longitude: (%s, %s)",
          property, latStr.get(), lngStr.get());
      return Optional.empty();
    }
    return timeZoneService.getTimeZone(lat, lng).map(TimeZone::toZoneId);
  }
}
