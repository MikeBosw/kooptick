package com.kooptick.jooptick.ktdb;

import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static java.util.Objects.requireNonNull;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.common.App;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.StreetAddress;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrderId;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerId;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.integration.entity.ImportRequest;
import com.kooptick.jooptick.integration.entity.ImportRequestId;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import com.kooptick.jooptick.integration.entity.ImportSuccess;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Optional;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;

@Singleton
public final class Ktdb {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final Jdbi jdbi;
  private final Gson gson;
  private final App app;

  @Inject
  Ktdb(Jdbi jdbi, Gson gson, App app) {
    this.jdbi = jdbi;
    this.gson = gson;
    this.app = app;
  }

  public ImmutableList<ImportRequestState> getLiveImports() {
    record Row(
        UUID kooptianId,
        String username,
        UUID requestId,
        Instant created,
        HostfullyRequestDetails details,
        Optional<ImportState> state) {}
    return jdbi
        .withHandle(
            h ->
                h
                    .createQuery(
                        """
                    SELECT
                      kooptian_id,
                      kooptian.username,
                      import_request.id as request_id,
                      import_request.created_ts as created,
                      import_request.blob as details,
                      import_state.blob as state
                    FROM import_request
                    INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
                    LEFT JOIN import_state ON import_request.id = import_state.import_request_id
                    WHERE import_request.vendor = 'hostfully' AND (
                      import_state.terminated IS NULL or import_state.terminated <> true
                    )
                    ORDER BY import_request.created_ts DESC
                    """)
                    .map(
                        row ->
                            new Row(
                                row.getColumn("kooptian_id", UUID.class),
                                row.getColumn("username", String.class),
                                row.getColumn("request_id", UUID.class),
                                row.getColumn("created", Instant.class),
                                gson.fromJson(
                                    row.getColumn("details", String.class),
                                    HostfullyRequestDetails.class),
                                Optional.ofNullable(row.getColumn("state", String.class))
                                    .map(s -> gson.fromJson(s, ImportState.class))))
                    .stream()
                    .collect(toImmutableList()))
        .stream()
        .map(
            row ->
                new ImportRequestState(
                    new ImportRequest(
                        new ImportRequestId(row.requestId),
                        row.created,
                        new Kooptian(row.kooptianId, row.username),
                        Vendor.HOSTFULLY,
                        Optional.of(new HostfullyCredentials(row.details.apiKey))),
                    row.state.orElse(
                        ImportState.blank(new ImportRequestId(row.requestId), Vendor.HOSTFULLY))))
        .collect(toImmutableList());
  }

  public void updateImport(ImportState state) {
    logger.atInfo().log("import state update: %s", state);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                ht -> {
                  ht.createUpdate(
                          """
  INSERT INTO import_state (import_request_id, blob, terminated)
  VALUES (
  :request_id::uuid, :blob, :terminated
  )
  ON CONFLICT (import_request_id)
  DO UPDATE SET
  blob = :blob, terminated = :terminated
  """)
                      .bind("request_id", state.requestId().value())
                      .bindByType(
                          "blob", state, QualifiedType.of(ImportState.class).with(Json.class))
                      .bind("terminated", state.status() == ImportStatus.TERMINATED)
                      .execute();
                  if (state.successness() != ImportSuccess.SUCCESS) {
                    return;
                  }
                  ht.createUpdate(
                          """
UPDATE import_state SET succeeded_ever = true
WHERE import_request_id = :request_id
""")
                      .bind("request_id", state.requestId().value())
                      .execute();
                }));
  }

  public Optional<ZoneId> getTimeZoneId(double lat, double lng) {
    return jdbi.withHandle(
            h ->
                h
                    .createQuery(
                        "SELECT time_zone_id FROM time_zone WHERE latitude = :lat AND longitude ="
                            + " :lng")
                    .bind("lat", lat)
                    .bind("lng", lng)
                    .mapTo(String.class)
                    .stream()
                    .findFirst())
        .map(ZoneId::of);
  }

  public void storeTimeZoneId(ZoneId zoneId, double lat, double lng) {
    jdbi.useHandle(
        h ->
            h.createUpdate(
                    """
INSERT INTO time_zone (latitude, longitude, time_zone_id) VALUES (:lat, :lng, :zone_id)
""")
                .bind("lat", lat)
                .bind("lng", lng)
                .bind("zone_id", zoneId.normalized().toString())
                .execute());
  }

  public Optional<Kooptian> findKooptian(String username) {
    return jdbi.withHandle(
        h ->
            h
                .createQuery("SELECT id, username FROM kooptian WHERE username = :username")
                .bind("username", username)
                .map(
                    (r, k) ->
                        new Kooptian(
                            r.getObject("id", UUID.class), r.getObject("username", String.class)))
                .stream()
                .findFirst());
  }

  public WithAdmin admin() {
    checkState(app == App.CLI_TOOL, "cannot run admin ktdb commands except from the command-line");
    return new WithAdmin();
  }

  private static record HostfullyRequestDetails(String apiKey) {}

  public WithKooptian of(Kooptian kooptian) {
    return new WithKooptian(kooptian);
  }

  public class WithAdmin {
    public void destroyRequestIfPresent(ImportRequest request) {
      jdbi.useHandle(
          h ->
              h.useTransaction(
                  ht -> {
                    ht.createUpdate("DELETE FROM import_state WHERE import_request_id = :id")
                        .bind("id", request.id().value())
                        .execute();
                    ht.createUpdate("DELETE FROM import_request WHERE id = :id")
                        .bind("id", request.id().value())
                        .execute();
                  }));
    }

    public void createRequest(ImportRequest request) {
      jdbi.useHandle(
          h ->
              h.createUpdate(
                      """
INSERT INTO import_request (id, vendor, blob, kooptian_id)
VALUES (:id, :vendor, :blob::jsonb, :kooptian_id)
""")
                  .bind("id", request.id().value())
                  .bind("vendor", request.vendor().toString().toLowerCase())
                  .bind("blob", gson.toJson(request.credentialsHostfully().orElseThrow()))
                  .bind("kooptian_id", request.kooptian().id())
                  .execute());
    }
  }

  public class WithKooptian {
    private final Kooptian kooptian;

    private WithKooptian(Kooptian kooptian) {
      this.kooptian = kooptian;
    }

    public void createClientsIfAbsent(ImmutableMap<HostfullyOwner, Client> clientByOwner) {
      logger.atInfo().log("ensuring existence of %s's %s clients", clientByOwner.size(), kooptian);
      jdbi.useHandle(
          h ->
              clientByOwner.forEach(
                  (owner, client) ->
                      h.useTransaction(
                          ht -> {
                            var existing =
                                ht
                                    .createQuery(
                                        """
SELECT COUNT(*) FROM hostfully_client
INNER JOIN client c on hostfully_client.kooptick_id = c.id
INNER JOIN kooptian k on c.kooptian_id = k.id
WHERE (
hostfully_id = :owner_id OR (
    c.first_name = :first_name AND c.last_name = :last_name AND c.email = :email
)
) AND kooptian_id = :kooptian_id
""")
                                    .bind("owner_id", owner.id().value())
                                    .bind("kooptian_id", kooptian.id())
                                    .bind("first_name", client.firstName())
                                    .bind("last_name", client.lastName())
                                    .bind("email", client.email())
                                    .mapTo(Integer.class)
                                    .stream()
                                    .findFirst();
                            if (existing.orElseThrow() > 0) {
                              return;
                            }
                            ht.createUpdate(
                                    """
INSERT INTO client (id, kooptian_id, first_name, last_name, email, mailing_address, phone_number)
VALUES (
:id::uuid, :kooptian_id, :first_name, :last_name, :email, :mailing_address, :phone_number
);\
""")
                                .bind("kooptian_id", kooptian.id())
                                .bind("id", client.id())
                                .bind("last_name", client.lastName())
                                .bind("first_name", client.firstName())
                                .bind("email", client.email())
                                .bind("mailing_address", client.mailingAddress())
                                .bind("phone_number", client.phoneNumber())
                                .execute();
                            ht.createUpdate(
                                    """
INSERT INTO hostfully_client (kooptick_id, hostfully_id, blob)
VALUES (:kooptick_id, :hostfully_id::uuid, :blob::jsonb);\
""")
                                .bind("kooptick_id", client.id())
                                .bind("hostfully_id", owner.id().value())
                                .bind("blob", owner.blob().toString())
                                .execute();
                          })));
    }

    public void createRealtiesIfAbsent(ImmutableMap<HostfullyProperty, Realty> realtyByProperty) {
      logger.atInfo().log("creating (up to) %s realties for %s", realtyByProperty.size(), kooptian);
      jdbi.useHandle(
          h ->
              realtyByProperty.forEach(
                  (property, realty) ->
                      h.useTransaction(
                          ht -> {
                            var existing =
                                ht
                                    .createQuery(
                                        """
SELECT COUNT(*) FROM hostfully_realty
INNER JOIN realty r on hostfully_realty.kooptick_id = r.id
INNER JOIN kooptian k on r.kooptian_id = k.id
WHERE (
    hostfully_id = :hostfully_id
) AND kooptian_id = :kooptian_id
                """)
                                    .bind("kooptian_id", kooptian.id())
                                    .bind("hostfully_id", property.id().value())
                                    .bind("complete_address", realty.address().complete())
                                    .mapTo(Integer.class)
                                    .stream()
                                    .findFirst()
                                    .orElseThrow();
                            if (existing > 0) {
                              logger.atFine().log(
                                  "not creating realty %s for Hostfully property %s because it"
                                      + " already exists or something with the same address"
                                      + " already exists",
                                  realty, property);
                              return;
                            }
                            ht.createUpdate(
                                    """
INSERT INTO realty (id, kooptian_id, name, address, client_id, time_zone_id)
VALUES (:id, :kooptian_id, :name, :address::jsonb, :client_id, :time_zone_id)
""")
                                .bind("id", realty.id())
                                .bind("kooptian_id", kooptian.id())
                                .bind("name", realty.name())
                                .bind("address", gson.toJson(realty.address()))
                                .bind("client_id", realty.client().map(Client::id))
                                .bind("time_zone_id", realty.timeZoneId())
                                .execute();
                            ht.createUpdate(
                                    """
INSERT INTO hostfully_realty (kooptick_id, hostfully_id, blob)
VALUES (:kooptick_id, :hostfully_id, :blob::jsonb)
""")
                                .bind("kooptick_id", realty.id())
                                .bind("hostfully_id", property.id().value())
                                .bind("blob", property.blob().orElseThrow().toString())
                                .execute();
                          })));
    }

    public void createBookingsIfAbsent(
        Realty realty, ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder) {
      logger.atInfo().log(
          "creating (up to) %s bookings for realty %s for %s",
          bookingByLeadAndOrder.size(), realty.id(), kooptian);
      jdbi.useHandle(
          h ->
              bookingByLeadAndOrder.forEach(
                  (leadAndOrder, booking) ->
                      h.useTransaction(
                          ht -> {
                            var existing =
                                ht
                                    .createQuery(
                                        """
            SELECT COUNT(*) FROM hostfully_booking_lead
            INNER JOIN booking b on b.id = hostfully_booking_lead.kooptick_id
            INNER JOIN realty r on b.realty_id = r.id
            INNER JOIN kooptian k on r.kooptian_id = k.id
            WHERE hostfully_id = :lead_id
            """)
                                    .bind("lead_id", leadAndOrder.lead().id().value())
                                    .mapTo(Integer.class)
                                    .stream()
                                    .findFirst()
                                    .orElseThrow();
                            if (existing > 0) {
                              return;
                            }
                            ht.createUpdate(
                                    """
INSERT INTO booking (id, start_ts, end_ts, realty_id)
VALUES (:id, :start_ts, :end_ts, :realty_id)
""")
                                .bind("id", booking.id())
                                .bind("start_ts", booking.start())
                                .bind("end_ts", booking.end())
                                .bind("realty_id", realty.id())
                                .execute();
                            ht.createUpdate(
                                    """
INSERT INTO hostfully_booking_lead (kooptick_id, hostfully_id, blob)
VALUES (:kooptick_id, :hostfully_id, :blob::jsonb)
""")
                                .bind("kooptick_id", booking.id())
                                .bind("hostfully_id", leadAndOrder.lead().id().value())
                                .bind("blob", leadAndOrder.lead().blob().toString())
                                .execute();
                            if (leadAndOrder.order().isEmpty()) {
                              return;
                            }
                            var order = leadAndOrder.order().get();
                            ht.createUpdate(
                                    """
INSERT INTO hostfully_booking_order (kooptick_id, hostfully_id, blob, hostfully_lead_id)
VALUES (:kooptick_id, :hostfully_id, :blob::jsonb, :hostfully_lead_id)
""")
                                .bind("kooptick_id", booking.id())
                                .bind("hostfully_id", order.id().map(HostfullyOrderId::value))
                                .bind("blob", order.blob().toString())
                                .bind("hostfully_lead_id", leadAndOrder.lead().id().value())
                                .execute();
                          })));
    }

    public ImmutableMap<HostfullyOwner, Client> getClientsHostfully() {
      return jdbi.withHandle(
          h ->
              h.createQuery(
                      """
SELECT id, hostfully_id, first_name, last_name, email, mailing_address, phone_number, blob::text
FROM client INNER JOIN hostfully_client hc on client.id = hc.kooptick_id
""")
                  .map(
                      (r, k) ->
                          new ClientWithHostfullyOwner(
                              new Client(
                                  r.getObject("id", UUID.class),
                                  r.getString("first_name"),
                                  r.getString("last_name"),
                                  r.getString("email"),
                                  r.getString("mailing_address"),
                                  r.getString("phone_number")),
                              new HostfullyOwner(
                                  new HostfullyOwnerId(r.getString("hostfully_id")),
                                  JsonParser.parseString(r.getString("blob")).getAsJsonObject())))
                  .collect(toImmutableMap(co -> co.owner, co -> co.client)));
    }

    public ImmutableMap<HostfullyPropertyId, Realty> getRealtiesHostfully() {
      return jdbi.withHandle(
          h ->
              h.inTransaction(
                  ht -> {
                    var clientById = getClientById(ht);
                    return h.createQuery(
                            """
SELECT realty.id, name, client_id, address::text, time_zone_id, hr.hostfully_id
FROM realty INNER JOIN hostfully_realty hr on realty.id = hr.kooptick_id
""")
                        .map(
                            (r, k) ->
                                new RealtyWithHostfullyPropertyId(
                                    new Realty(
                                        r.getObject("id", UUID.class),
                                        r.getString("name"),
                                        gson.fromJson(r.getString("address"), StreetAddress.class),
                                        Optional.ofNullable(r.getObject("client_id", UUID.class))
                                            .map(requireNonNull(clientById::get)),
                                        Optional.ofNullable(r.getString("time_zone_id"))
                                            .map(ZoneId::of)),
                                    new HostfullyPropertyId(r.getString("hostfully_id"))))
                        .collect(toImmutableMap(r -> r.property, r -> r.realty));
                  }));
    }

    private ImmutableMap<UUID, Client> getClientById(Handle h) {
      return h.createQuery(
              """
SELECT id, kooptian_id, first_name, last_name, email, mailing_address, phone_number
FROM client INNER JOIN hostfully_client hc on client.id = hc.kooptick_id
""")
          .map(
              (r, k) ->
                  new Client(
                      r.getObject("id", UUID.class),
                      r.getString("first_name"),
                      r.getString("last_name"),
                      r.getString("email"),
                      r.getString("mailing_address"),
                      r.getString("phone_number")))
          .collect(toImmutableMap(Client::id, c -> c));
    }
  }

  private record ClientWithHostfullyOwner(Client client, HostfullyOwner owner) {}

  private record RealtyWithHostfullyPropertyId(Realty realty, HostfullyPropertyId property) {}
}
