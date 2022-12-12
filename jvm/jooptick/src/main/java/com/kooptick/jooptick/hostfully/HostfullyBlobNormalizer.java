package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableBiMap.toImmutableBiMap;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static java.util.stream.Collectors.joining;

import com.google.common.collect.ImmutableBiMap;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Ordering;
import com.google.common.collect.Streams;
import com.google.common.flogger.FluentLogger;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.alert.AdminAlertSender;
import com.kooptick.jooptick.alert.Alerts;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.StreetAddress;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.ImpSpec;
import com.kooptick.jooptick.ktdb.Ktdb;
import com.loopathena.scaffold.common.alert.entity.Alert;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.thread.Threads;
import java.math.BigDecimal;
import java.time.*;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;
import java.util.function.Predicate;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyBlobNormalizer {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private static final String NO_MAILING_ADDRESS = "";
  private static final ImmutableSet<String> SOFT_BOOKING_STATUSES =
      ImmutableSet.of(
          "ARCHIVED",
          "CLOSED_HOLD",
          "CANCELLED_BY_TRAVELER",
          "CANCELLED",
          "DECLINED",
          "CANCELLED_BY_OWNER",
          "BLOCKED");

  private final Ktdb db;
  private final AdminAlertSender adminAlerter;

  @Inject
  HostfullyBlobNormalizer(Ktdb ktdb, AdminAlertSender adminAlerter) {
    this.db = ktdb;
    this.adminAlerter = adminAlerter;
  }

  private static StreetAddress getStreetAddress(HostfullyProperty property) {
    var blob = property.blob().orElseThrow();
    var address1 = Json.from(blob).getString("address1").orElse("");
    var address2 = Json.from(blob).getString("address2").orElse("");
    var city = Json.from(blob).getString("city").orElse("");
    var state = Json.from(blob).getString("state").orElse("");
    var country = Json.from(blob).getString("countryCode").orElse("");
    var zip = Json.from(blob).getString("postalCode").orElse("");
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

  void migrate(ImpSpec request, HostfullyImpBlob blob) {
    Kooptian kooptian = request.kooptian();
    Optional<HostfullyImpBlob> oldBlob = db.of(kooptian).getHostfullyBlob(request);
    if (oldBlob.isPresent() && oldBlob.get().equals(blob)) {
      logger.atInfo().log("%s's data unchanged; updating anyway in case of code changes", kooptian);
    }
    ImmutableMap<HostfullyOwner, Client> clientByOwner = toClients(kooptian, blob);
    ImmutableMap<HostfullyProperty, Realty> realtyByProperty =
        toRealties(kooptian, blob, clientByOwner);
    db.of(kooptian).upsertClients(clientByOwner);
    db.of(kooptian).upsertRealties(realtyByProperty);
    realtyByProperty.forEach(
        (property, realty) -> {
          var bookingByLeadAndOrder = toBookings(realty, property);
          notifyAdminIfConflictsExist(kooptian, realty, property, bookingByLeadAndOrder);
          db.of(kooptian).upsertBookings(realty, bookingByLeadAndOrder);
        });
    informAdminOfImportStatus(request, blob);
  }

  private void informAdminOfImportStatus(ImpSpec request, HostfullyImpBlob blob) {
    try {
      HostfullySummary summary = new HostfullySummary(Optional.of(blob));
      int attempts = Optional.ofNullable(summary.propertiesToFetch()).orElse(0);
      int failures = Optional.ofNullable(summary.propertiesWithFailedBookings()).orElse(0);
      int successes = attempts - failures;
      Alert.Severity severity;
      if (failures == 0) {
        severity = Alert.Severity.BENIGN;
      } else if (failures <= 3 && failures <= attempts / 10) {
        severity = Alert.Severity.WARNING;
      } else {
        severity = Alert.Severity.CRITICAL;
      }
      String key = failures == 0 ? "import completed for %s" : "import partially completed for %s";
      String missing =
          failures == 0
              ? null
              : blob.properties().orElse(ImmutableList.of()).stream()
                  .filter(p -> p.leads().didFail() || p.orders().didFail())
                  .map(HostfullyProperty::toString)
                  .collect(joining(", "));
      String details = missing == null ? "" : (" Missing the following: " + missing);
      Alerts.builder()
          .severity(severity)
          .affecting(request.kooptian())
          .about(AlertKey.of(key, request.kooptian()))
          .saying("Imported %s/%s properties' bookings.".formatted(successes, attempts) + details)
          .send(adminAlerter);
    } catch (RuntimeException e) {
      if (Threads.isInterruption(e)) {
        throw e;
      }
      logger.atWarning().withCause(e).log("failed to notify admin of import status");
    }
  }

  private void notifyAdminIfConflictsExist(
      Kooptian kooptian,
      Realty realty,
      HostfullyProperty property,
      ImmutableBiMap<HostfullyLeadAndOrder, Booking> bookingByLeadOrder) {
    ImmutableBiMap<Booking, HostfullyLeadAndOrder> leadOrderByBooking =
        bookingByLeadOrder.inverse();
    ImmutableList<Booking> bookings =
        bookingByLeadOrder.values().stream()
            .filter(
                booking ->
                    !SOFT_BOOKING_STATUSES.contains(
                        leadOrderByBooking.get(booking).lead().status().orElse("")))
            .filter(booking -> leadOrderByBooking.get(booking).order().isPresent())
            .sorted()
            .collect(toImmutableList());
    ImmutableList<ImmutableSet<HostfullyLeadId>> overlaps =
        IntStream.range(0, bookings.size() - 1)
            .boxed()
            .filter(
                i -> {
                  Booking a = bookings.get(i);
                  Booking b = bookings.get(i + 1);
                  return Ordering.natural().max(a.end(), b.start()).equals(a.end());
                })
            .map(
                i ->
                    ImmutableSet.of(
                        leadOrderByBooking.get(bookings.get(i)).lead().id(),
                        leadOrderByBooking.get(bookings.get(i + 1)).lead().id()))
            .collect(toImmutableList());
    if (!overlaps.isEmpty()) {
      Alerts.builder()
          .severity(Alert.Severity.ERROR)
          .affecting(kooptian)
          .about("%s has one or more overlapping booking(s)".formatted(kooptian))
          .saying("%s (%s): %s".formatted(property.id(), realty.name(), overlaps))
          .send(adminAlerter);
    }
  }

  private ImmutableBiMap<HostfullyLeadAndOrder, Booking> toBookings(
      Realty realty, HostfullyProperty property) {
    var orderByLeadId =
        property.orders().orElseNoOrders().stream()
            .collect(toImmutableMap(HostfullyOrder::leadId, o -> o));
    var leadsWithoutOrders =
        property.leads().orElseNoLeads().stream()
            .map(HostfullyLead::id)
            .filter(id -> orderByLeadId.get(id) == null)
            .map(HostfullyLeadId::value)
            .collect(toImmutableSet());
    if (!leadsWithoutOrders.isEmpty()) {
      logger.atFine().log(
          "realty %s has orders (financial info) available for these leads (bookings): %s"
              .formatted(
                  realty,
                  orderByLeadId.keySet().stream()
                      .map(HostfullyLeadId::value)
                      .collect(toImmutableSet())));
      logger.atFine().log(
          "realty %s has no order (financial info) available for these leads (bookings): %s"
              .formatted(realty, leadsWithoutOrders));
    }
    return property.leads().orElseNoLeads().stream()
        .map(
            lead ->
                new HostfullyLeadAndOrder(lead, Optional.ofNullable(orderByLeadId.get(lead.id()))))
        .collect(
            toImmutableBiMap(
                lao -> lao, lao -> toNewBooking(realty.timeZoneId().orElseThrow(), lao)));
  }

  private ImmutableMap<HostfullyProperty, Realty> toRealties(
      Kooptian kooptian,
      HostfullyImpBlob blob,
      ImmutableMap<HostfullyOwner, Client> clientByOwner) {
    ImmutableMap<HostfullyPropertyId, Realty> existing = db.of(kooptian).getRealtiesHostfully();
    return blob.properties().orElseThrow().stream()
        .collect(
            toImmutableMap(
                p -> p,
                p -> {
                  Realty newRealty = toNewRealty(p, clientByOwner);
                  return Optional.ofNullable(existing.get(p.id()))
                      .map(r -> newRealty.cloneWithId(r.id()))
                      .orElse(newRealty);
                }));
  }

  private Realty toNewRealty(
      HostfullyProperty property, ImmutableMap<HostfullyOwner, Client> clientByOwner) {
    return new Realty(
        UUID.randomUUID(),
        Json.from(property.blob().orElseThrow()).getString("name").orElse(""),
        getStreetAddress(property),
        property.owner().flatMap(o -> o.owner().map(clientByOwner::get)),
        property.timeZone().orElseThrow().value(),
        Json.from(property.blob().orElseThrow())
            .getProperty("cleaningFeeAmount")
            .map(p -> p.getAsBigDecimal().multiply(new BigDecimal("100")).intValue()),
        !property.isActive());
  }

  private ImmutableMap<HostfullyOwner, Client> toClients(Kooptian kooptian, HostfullyImpBlob blob) {
    ImmutableMap<HostfullyOwner, Client> existing = db.of(kooptian).getClientsHostfully();
    Stream<HostfullyOwner> ownersFromProperties =
        blob.properties().orElseThrow().stream()
            .map(p -> p.owner().orElseThrow())
            .map(HostfullyOwnerOrNobody::owner)
            .filter(Optional::isPresent)
            .map(Optional::orElseThrow);
    Stream<HostfullyOwner> ownersWithOrWithoutProperties = blob.owners().orElseThrow().stream();
    return Streams.concat(ownersFromProperties, ownersWithOrWithoutProperties)
        .distinct()
        .collect(
            toImmutableMap(
                o -> o,
                o -> {
                  Client newClient = toNewClient(o);
                  return Optional.ofNullable(existing.get(o))
                      .map(c -> newClient.cloneWithId(c.id()))
                      .orElse(newClient);
                }));
  }

  private static Client toNewClient(HostfullyOwner owner) {
    return new Client(
        UUID.randomUUID(),
        Json.from(owner.blob()).getString("firstName").orElse("").trim(),
        Json.from(owner.blob()).getString("lastName").orElse("").trim(),
        Json.from(owner.blob()).getString("email").orElse("").trim(),
        NO_MAILING_ADDRESS,
        Json.from(owner.blob()).getString("phoneNumber").orElse("").trim(),
        owner.managementRate());
  }

  private Booking toNewBooking(ZoneId zoneId, HostfullyLeadAndOrder leadAndOrder) {
    Json.SafeGetter leadJson = Json.from(leadAndOrder.lead().blob());
    String checkIn = leadJson.getString("checkInDate").orElseThrow();
    String checkOut = leadJson.getString("checkOutDate").orElseThrow();
    Optional<String> status = leadJson.getString("status");

    if (status.isEmpty()) {
      logger.atWarning().atMostEvery(30, TimeUnit.MINUTES).log(
          "booking's lead has no status: %s", leadAndOrder.lead().id());
    }
    return new Booking(
        UUID.randomUUID(),
        parseChrono(zoneId, checkIn),
        parseChrono(zoneId, checkOut).minus(Duration.ofSeconds(1)),
        status,
        leadAndOrder.normalized().guestPaymentCentsImaginary());
  }

  private Instant parseChrono(ZoneId zoneId, String chrono) {
    if (chrono.strip().contains(" ")) {
      String[] parts = chrono.strip().split(" ");
      if (parts.length != 2) {
        throw new IllegalArgumentException(
            "expected either \"YYYY-MM-DD\" or \"YYYY-MM-DD HH:mm\" format, got: %s"
                .formatted(chrono));
      }
      return ZonedDateTime.of(LocalDate.parse(parts[0]).atTime(LocalTime.parse(parts[1])), zoneId)
          .toInstant();
    } else {
      return ZonedDateTime.of(LocalDate.parse(chrono).atTime(LocalTime.NOON), zoneId).toInstant();
    }
  }
}
