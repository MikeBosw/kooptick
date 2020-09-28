package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;
import static com.google.common.truth.Truth8.assertThat;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.BOOKING;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.CLIENT;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.LEAD;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.LEAD_AND_ORDER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.ORDER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.OWNER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.PROPERTY;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.REALTY;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.SOMEBODY;

import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.integration.ImportRequestState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.qualifier.QualifiedType;
import org.jdbi.v3.json.Json;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class KtdbTest {

  private static final HostfullyCredentials REQUEST_DETAILS = new HostfullyCredentials("apiKey");
  private static Ktdb ktdb;
  private static Jdbi jdbi;
  private UUID requestId;

  @BeforeAll
  static void beforeAll() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK);
    ktdb = injector.getInstance(Ktdb.class);
    jdbi = injector.getInstance(Jdbi.class);
  }

  @Test
  void createBookingsIfAbsent_absentBooking_bookingInserted() {
    assertThat(ktdb.of(SOMEBODY).getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.of(SOMEBODY).createClientsIfAbsent(ImmutableMap.of(OWNER, CLIENT));
    ktdb.of(SOMEBODY).createOrUpdateRealties(ImmutableMap.of(PROPERTY, REALTY));

    ktdb.of(SOMEBODY).createOrUpdateBookings(REALTY, ImmutableMap.of(LEAD_AND_ORDER, BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.of(SOMEBODY).getBookingHostfully(LEAD.id());

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
  }

  @Test
  void createBookingsIfAbsent_alteredLead_leadUpdated() {
    assertThat(ktdb.of(SOMEBODY).getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.of(SOMEBODY).createClientsIfAbsent(ImmutableMap.of(OWNER, CLIENT));
    ktdb.of(SOMEBODY).createOrUpdateRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.of(SOMEBODY)
        .createOrUpdateBookings(
            REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.of(SOMEBODY).getBookingHostfully(LEAD.id());
    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(LEAD.id(), LEAD.blob().withProperty("extraInfo", "something added"));

    ktdb.of(SOMEBODY)
        .createOrUpdateBookings(
            REALTY,
            ImmutableMap.of(new HostfullyLeadAndOrder(modified, Optional.empty()), BOOKING));
  }

  @Test
  void createBookingsIfAbsent_unchangedLeadNoOrder_nothingDone() {
    assert false;
  }

  @Test
  void createBookingsIfAbsent_unchangedLeadAlteredOrder_orderUpdated() {
    assert false;
  }

  @Test
  void createBookingsIfAbsent_unchangedLeadNewOrder_orderInserted() {
    assert false;
  }

  @Test
  void createBookingsIfAbsent_unchangedLeadUnchangedOrder_nothingDone() {
    assert false;
  }

  @Test
  void createRealtiesIfAbsent_newRealty_realtyInserted() {
    assert false;
  }

  @Test
  void createRealtiesIfAbsent_unchanged_nothingDone() {
    assert false;
  }

  @Test
  void createRealtiesIfAbsent_changedRealtyName_realtyUpdated() {
    assert false;
  }

  @Test
  void createRealtiesIfAbsent_changedPropertyBlob_blobUpdated() {
    assert false;
  }

  @Test
  void createRealtiesIfAbsent_superficiallyChangedPropertyBlob_nothingDone() {
    assert false;
  }

  @Test
  void updateImport_success() {
    assertThat(
            ktdb.getLiveImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected = EntityTestSupport.createImportState(requestId);

    ktdb.updateImport(expected);

    final ImmutableSet<ImportState> result =
        ktdb.getLiveImports().stream().map(ImportRequestState::state).collect(toImmutableSet());
    assertThat(result).containsExactlyElementsIn(ImmutableSet.of(expected));
  }

  @Test
  void updateImport_successThenFailure_succeededEverFieldIsStillTrue() {
    assertThat(
            ktdb.getLiveImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState success =
        EntityTestSupport.createImportState(requestId)
            .withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
    final ImportState failure =
        EntityTestSupport.createImportState(requestId)
            .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED);

    ktdb.updateImport(success);
    ktdb.updateImport(failure);

    var result =
        jdbi.withHandle(
            h ->
                h
                    .createQuery(
                        """
SELECT succeeded_ever FROM import_state WHERE import_request_id = :request_id
""")
                    .bind("request_id", requestId)
                    .mapTo(Boolean.class)
                    .stream()
                    .findFirst()
                    .orElseThrow());

    assertThat(result).isTrue();
  }

  @BeforeEach
  void setUp() {
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  handle
                      .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                      .bind("id", SOMEBODY.id())
                      .bind("username", SOMEBODY.username())
                      .execute();
                  this.requestId =
                      handle
                          .createUpdate(
                              """
INSERT INTO import_request (blob, kooptian_id) VALUES (:blob, :kooptian_id::uuid)
""")
                          .bindByType(
                              "blob",
                              REQUEST_DETAILS,
                              QualifiedType.of(HostfullyCredentials.class).with(Json.class))
                          .bind("kooptian_id", SOMEBODY.id())
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(UUID.class)
                          .stream()
                          .findFirst()
                          .orElseThrow();
                }));
  }

  @AfterEach
  void tearDown() {
    jdbi.useHandle(
        handle ->
            handle.useTransaction(
                h ->
                    KtdbTestSupport.TABLES.forEach(
                        table ->
                            h.createUpdate("DELETE FROM %s WHERE true".formatted(table))
                                .execute())));
  }
}
