package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableList.toImmutableList;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.integration.entity.ImportRequest;
import com.kooptick.jooptick.integration.entity.ImportRequestId;
import com.kooptick.jooptick.integration.entity.ImportRequestState;
import com.kooptick.jooptick.integration.entity.ImportState;
import com.kooptick.jooptick.integration.entity.ImportStatus;
import java.time.Instant;
import java.util.Optional;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;

@Singleton
public final class Ktdb {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private final Jdbi jdbi;
  private final Gson gson;

  @Inject
  Ktdb(Jdbi jdbi, Gson gson) {
    this.jdbi = jdbi;
    this.gson = gson;
  }

  public ImmutableList<ImportRequestState> getLiveImports() {
    record Row(
        String userId,
        String username,
        String requestId,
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
                      kooptian_id as user_id,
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
                                row.getColumn("user_id", String.class),
                                row.getColumn("username", String.class),
                                row.getColumn("request_id", String.class),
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
                        new Kooptian(row.userId, row.username),
                        Vendor.HOSTFULLY,
                        Optional.of(new HostfullyCredentials(row.details.apiKey))),
                    row.state.orElse(
                        new ImportState(new ImportRequestId(row.requestId), Vendor.HOSTFULLY))))
        .collect(toImmutableList());
  }

  public void updateImport(ImportState state) {
    logger.atInfo().log("import state update: %s", state);
    jdbi.useHandle(
        h ->
            h.createUpdate(
                    """
INSERT INTO import_state (import_request_id, blob, terminated)
  VALUES (:request_id::uuid, :blob, :terminated)
  ON CONFLICT (import_request_id) DO UPDATE SET blob = :blob, terminated = :terminated
""")
                .bind("request_id", state.requestId().value())
                .bindByType("blob", state, QualifiedType.of(ImportState.class).with(Json.class))
                .bind("terminated", state.status() == ImportStatus.TERMINATED)
                .execute());
  }

  private static record HostfullyRequestDetails(String apiKey) {}

  public WithKooptian withKooptian(Kooptian kooptian) {
    return new WithKooptian(kooptian);
  }

  public class WithKooptian {
    private final Kooptian kooptian;

    private WithKooptian(Kooptian kooptian) {
      this.kooptian = kooptian;
    }

    public void createClientsIfAbsent(ImmutableMap<HostfullyOwner, Client> clientbyOwner) {
      logger.atInfo().log("creating (up to) %s clients for %s", clientbyOwner.size(), kooptian);
      throw new UnsupportedOperationException("Unimplemented method.");
    }

    public void createRealtiesIfAbsent(ImmutableMap<HostfullyProperty, Realty> realtyByProperty) {
      logger.atInfo().log("creating (up to) %s realties for %s", realtyByProperty.size(), kooptian);
      throw new UnsupportedOperationException("Unimplemented method.");
    }

    public void createBookingsIfAbsent(
        Realty realty, ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder) {
      logger.atInfo().log(
          "creating (up to) %s bookings for realty %s for %s",
          bookingByLeadAndOrder.size(), realty.id(), kooptian);
      throw new UnsupportedOperationException("Unimplemented method.");
    }
  }
}
