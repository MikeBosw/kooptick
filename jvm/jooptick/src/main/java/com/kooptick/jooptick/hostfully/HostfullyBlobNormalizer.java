package com.kooptick.jooptick.hostfully;

import static com.google.common.collect.ImmutableMap.toImmutableMap;

import com.google.common.collect.ImmutableMap;
import com.kooptick.jooptick.common.json.Json;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.ClientId;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerOrNobody;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.hostfully.entity.ImportBlobHostfully;
import com.kooptick.jooptick.ktdb.Ktdb;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;

@Singleton
final class HostfullyBlobNormalizer {

  private static final String NO_MAILING_ADDRESS = "";
  private final Ktdb db;

  @Inject
  HostfullyBlobNormalizer(Ktdb ktdb) {
    this.db = ktdb;
  }

  void migrate(Kooptian kooptian, ImportBlobHostfully blob) {
    ImmutableMap<HostfullyOwner, Client> clientbyOwner = toClients(blob);
    ImmutableMap<HostfullyProperty, Realty> realtyByProperty = toRealties(blob, clientbyOwner);
    db.withKooptian(kooptian).createClientsIfAbsent(clientbyOwner);
    db.withKooptian(kooptian).createRealtiesIfAbsent(realtyByProperty);
    realtyByProperty.forEach(
        (property, realty) -> {
          ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder = toBookings(property);
          db.withKooptian(kooptian).createBookingsIfAbsent(realty, bookingByLeadAndOrder);
        });
  }

  private static ImmutableMap<HostfullyLeadAndOrder, Booking> toBookings(
      HostfullyProperty property) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  private static ImmutableMap<HostfullyProperty, Realty> toRealties(
      ImportBlobHostfully blob, ImmutableMap<HostfullyOwner, Client> clientbyOwner) {
    throw new UnsupportedOperationException("Unimplemented method.");
  }

  private static ImmutableMap<HostfullyOwner, Client> toClients(ImportBlobHostfully blob) {
    return blob.properties().orElseThrow().stream()
        .map(p -> p.owner().orElseThrow())
        .map(HostfullyOwnerOrNobody::owner)
        .filter(Optional::isPresent)
        .map(Optional::orElseThrow)
        .collect(toImmutableMap(o -> o, HostfullyBlobNormalizer::toClient));
  }

  private static Client toClient(HostfullyOwner owner) {
    return new Client(
        new ClientId(UUID.randomUUID()),
        Json.getString(owner.blob(), "firstName", ""),
        Json.getString(owner.blob(), "lastName", ""),
        Json.getString(owner.blob(), "email", ""),
        Json.getString(owner.blob(), "phoneNumber", ""),
        NO_MAILING_ADDRESS);
  }
}
