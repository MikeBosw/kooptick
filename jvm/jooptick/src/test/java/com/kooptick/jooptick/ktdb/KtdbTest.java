package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;
import static com.google.common.truth.Truth8.assertThat;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.BOOKING;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.CLIENT;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.CLIENT_ALT;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.LEAD;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.LEAD_AND_ORDER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.ORDER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.OWNER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.OWNER_ALT;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.PROPERTY;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.Hostfully.PROPERTY_WITH_ALT_OWNER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.REALTY;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.REALTY_WITH_ALT_OWNER;
import static com.kooptick.jooptick.common.testing.EntityTestSupport.SOMEBODY;

import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.EntityTestSupport;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.integration.ImportRequestState;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.worthworth.scaffold.bootstrap.Modules;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.Env;
import com.worthworth.scaffold.common.time.testing.FakeClock;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class KtdbTest {
  private static final HostfullyCredentials REQUEST_DETAILS = new HostfullyCredentials("");
  private Ktdb ktdbAll;
  private Jdbi jdbi;
  private UUID requestId;
  private FakeClock clock;
  private Ktdb.WithKooptian ktdb;

  @BeforeEach
  void setUp() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK);
    jdbi = injector.getInstance(Jdbi.class);
    ktdbAll = injector.getInstance(Ktdb.class);
    clock = injector.getInstance(FakeClock.class);
    ktdb = ktdbAll.of(SOMEBODY);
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
INSERT INTO import_request (vendor_key, kooptian_id) VALUES (:vendor_key, :kooptian_id::uuid)
""")
                          .bind("vendor_key", REQUEST_DETAILS.apiKey())
                          .bind("kooptian_id", SOMEBODY.id())
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(UUID.class)
                          .stream()
                          .findFirst()
                          .orElseThrow();
                }));
  }

  @Test
  void upsertBookings_absentBooking_bookingInserted() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));

    ktdb.upsertBookings(REALTY, ImmutableMap.of(LEAD_AND_ORDER, BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  @Test
  void upsertClients_success() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(OWNER, CLIENT));
  }

  @Test
  void upsertClients_hostfullyBlobInsignificantlyAltered_noEffect() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertClients(
        ImmutableMap.of(new HostfullyOwner(OWNER.blob().withProperty("irrelevant", 5)), CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(OWNER, CLIENT));
  }

  @Test
  void upsertClients_hostfullyBlobSignificantlyAltered_noEffect() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var expectedClient = CLIENT_ALT.cloneWithId(CLIENT.id());
    var expectedOwner = new HostfullyOwner(OWNER.blob().withProperty("commissionRate", 85));
    ktdb.upsertClients(ImmutableMap.of(expectedOwner, expectedClient));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(expectedOwner, expectedClient));
  }

  @Test
  void upsertBookings_insignificantlyAlteredLead_nothingDone() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    assertThat(ktdb.getBookingHostfully(LEAD.id()))
        .hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            LEAD.blob().withProperty("extraInfo", "something something").getAsJsonObject());

    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(modified, Optional.empty()), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_significantlyAlteredLead_leadUpdated() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    assertThat(ktdb.getBookingHostfully(LEAD.id()))
        .hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(LEAD.blob().withProperty("checkInDate", "2020-12-25").getAsJsonObject());

    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(modified, Optional.empty()), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, modified, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(2);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_unchangedLeadNoOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    assertThat(ktdb.getBookingHostfully(LEAD.id()))
        .hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));

    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_unchangedLeadInsignificantlyAlteredOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.of(ORDER)), BOOKING));
    assertThat(ktdb.getBookingHostfully(LEAD.id()))
        .hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            ORDER.orderId(), LEAD.id(), ORDER.blob().withProperty("extraInfo", "something added"));

    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.of(modified)), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  @Test
  void upsertBookings_unchangedLeadImpactfullyAlteredOrder_orderAndBookingUpdated() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.of(ORDER)), BOOKING));
    assertThat(ktdb.getBookingHostfully(LEAD.id()))
        .hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            ORDER.orderId(), LEAD.id(), ORDER.blob().withProperty("total", "1023.45"));

    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.of(modified)), BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(modified)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(2);
  }

  @Test
  void upsertBookings_unchangedLeadCreatedOrder_orderInserted() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(
        REALTY, ImmutableMap.of(new HostfullyLeadAndOrder(LEAD, Optional.empty()), BOOKING));
    Optional<FromDb.BookingHostfully> before = ktdb.getBookingHostfully(LEAD.id());
    assertThat(before).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.empty()));

    ktdb.upsertBookings(REALTY, ImmutableMap.of(LEAD_AND_ORDER, BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
  }

  @Test
  void upsertBookings_unchangedLeadUnchangedOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    ktdb.upsertBookings(REALTY, ImmutableMap.of(LEAD_AND_ORDER, BOOKING));
    Optional<FromDb.BookingHostfully> before = ktdb.getBookingHostfully(LEAD.id());
    assertThat(before).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));

    ktdb.upsertBookings(REALTY, ImmutableMap.of(LEAD_AND_ORDER, BOOKING));
    Optional<FromDb.BookingHostfully> result = ktdb.getBookingHostfully(LEAD.id());
    int resultLeadRevisionCount = countHostfullyLeadRevisions();
    int resultOrderRevisionCount = countHostfullyOrderRevisions();

    assertThat(result).hasValue(new FromDb.BookingHostfully(BOOKING, LEAD, Optional.of(ORDER)));
    assertThat(resultLeadRevisionCount).isEqualTo(1);
    assertThat(resultOrderRevisionCount).isEqualTo(1);
  }

  @Test
  void upsertRealties_newRealty_realtyInserted() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var expected = new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_ownerChanged_ownerUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT, OWNER_ALT, CLIENT_ALT));
    var clientsCreated = ktdb.getClientsHostfully();
    assertThat(clientsCreated)
        .containsExactlyEntriesIn(ImmutableMap.of(OWNER, CLIENT, OWNER_ALT, CLIENT_ALT));
    var realtyExpectedAtFirst =
        new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    Optional<FromDb.RealtyHostfully> realtyAtFirst = ktdb.getRealtyHostfully(PROPERTY.id());
    assertThat(realtyAtFirst).hasValue(realtyExpectedAtFirst);
    var expected =
        new FromDb.RealtyHostfully(
            REALTY_WITH_ALT_OWNER,
            PROPERTY_WITH_ALT_OWNER.id(),
            PROPERTY_WITH_ALT_OWNER.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(PROPERTY_WITH_ALT_OWNER, REALTY_WITH_ALT_OWNER));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_unchanged_nothingDone() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var expected = new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    assertThat(ktdb.getRealtyHostfully(PROPERTY.id())).hasValue(expected);

    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_changedRealtyName_realtyUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var before = new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    assertThat(ktdb.getRealtyHostfully(PROPERTY.id())).hasValue(before);
    var property = PROPERTY.withBlob(PROPERTY.blob().orElseThrow().withProperty("a", "b"));
    var realty = REALTY.withName("foo");
    var expected = new FromDb.RealtyHostfully(realty, PROPERTY.id(), property.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(property, realty));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlob_blobUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var vanilla = new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    assertThat(ktdb.getRealtyHostfully(PROPERTY.id())).hasValue(vanilla);
    var property =
        PROPERTY.withBlob(
            PROPERTY
                .blob()
                .orElseThrow()
                .withProperty("new info", 5)
                .withProperty("name", "hallo"));
    var expected =
        new FromDb.RealtyHostfully(
            REALTY.withName("hallo"), PROPERTY.id(), property.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(property, REALTY.withName("hallo")));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlobButNotRealty_nothingUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(OWNER, CLIENT));
    var expected = new FromDb.RealtyHostfully(REALTY, PROPERTY.id(), PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(PROPERTY, REALTY));
    assertThat(ktdb.getRealtyHostfully(PROPERTY.id())).hasValue(expected);
    var property = PROPERTY.withBlob(PROPERTY.blob().orElseThrow().withProperty("new info", 5));

    ktdb.upsertRealties(ImmutableMap.of(property, REALTY));
    Optional<FromDb.RealtyHostfully> result = ktdb.getRealtyHostfully(PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void updateImport_success() {
    clock.freeze();
    assertThat(
            ktdbAll.getUnstartedImports().stream()
                .map(ImportRequestState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected = EntityTestSupport.createImportState(requestId);

    ktdbAll.updateImport(expected);

    final ImmutableSet<ImportState> result =
        ktdbAll.getUnstartedImports().stream()
            .map(ImportRequestState::state)
            .collect(toImmutableSet());
    assertThat(result).containsExactlyElementsIn(ImmutableSet.of(expected));
  }

  @Test
  void updateImport_successThenFailure_succeededEverFieldIsStillTrue() {
    assertThat(
            ktdbAll.getUnstartedImports().stream()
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

    ktdbAll.updateImport(success);
    ktdbAll.updateImport(failure);

    var result =
        jdbi.withHandle(
            h ->
                h
                    .createQuery(
                        """
SELECT ever_succeeded FROM import_request WHERE id = :request_id
""")
                    .bind("request_id", requestId)
                    .mapTo(Boolean.class)
                    .stream()
                    .findFirst()
                    .orElseThrow());

    assertThat(result).isTrue();
  }

  @AfterEach
  void tearDown() {
    jdbi.useHandle(
        handle ->
            handle.useTransaction(
                h ->
                    KtdbTestSupport.TABLES_TO_NUKE.forEach(
                        table ->
                            h.createUpdate("DELETE FROM %s WHERE true".formatted(table))
                                .execute())));
  }

  private int countHostfullyLeadRevisions() {
    return countRevisions("hostfully_booking_lead_revision");
  }

  private int countHostfullyOrderRevisions() {
    return countRevisions("hostfully_booking_order_revision");
  }

  private int countHostfullyRealtyRevisions() {
    return countRevisions("hostfully_realty_revision");
  }

  private int countKooptickRealtyRevisions() {
    return countRevisions("realty_revision");
  }

  private int countRevisions(String table) {
    return jdbi.withHandle(
        h ->
            h.createQuery("SELECT COUNT(*) FROM %s".formatted(table)).mapTo(Integer.class).stream()
                .findFirst()
                .orElseThrow());
  }
}
