package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;
import static com.google.common.truth.Truth8.assertThat;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportSpecAndState;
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

  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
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
    ktdb = ktdbAll.of(TestEntities.SOMEBODY);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                handle -> {
                  handle
                      .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                      .bind("id", TestEntities.SOMEBODY.id())
                      .bind("username", TestEntities.SOMEBODY.username())
                      .execute();
                  handle
                      .createUpdate("INSERT INTO kooptian (id, username) VALUES (:id, :username)")
                      .bind("id", TestEntities.SOMEBODY_ELSE.id())
                      .bind("username", TestEntities.SOMEBODY_ELSE.username())
                      .execute();
                  this.requestId =
                      handle
                          .createUpdate(
                              """
INSERT INTO import_request (vendor_key, kooptian_id) VALUES (:vendor_key, :kooptian_id::uuid)
""")
                          .bind("vendor_key", TestEntities.HOSTFULLY_API_KEY.apiKey())
                          .bind("kooptian_id", TestEntities.SOMEBODY.id())
                          .executeAndReturnGeneratedKeys("id")
                          .mapTo(UUID.class)
                          .stream()
                          .findFirst()
                          .orElseThrow();
                  handle
                      .createUpdate(
                          """
INSERT INTO import_request (vendor_key, kooptian_id) VALUES (:vendor_key, :kooptian_id::uuid)
""")
                      .bind("vendor_key", TestEntities.HOSTFULLY_API_KEY_2.apiKey())
                      .bind("kooptian_id", TestEntities.SOMEBODY_ELSE.id())
                      .executeAndReturnGeneratedKeys("id")
                      .mapTo(UUID.class)
                      .stream()
                      .findFirst()
                      .orElseThrow();
                }));
  }

  @Test
  void upsertBookings_absentBooking_bookingInserted() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  @Test
  void upsertClients_success() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result)
        .containsExactlyEntriesIn(
            ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
  }

  @Test
  void upsertClients_hostfullyBlobInsignificantlyAltered_noEffect() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertClients(
        ImmutableMap.of(
            new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("irrelevant", 5)),
            TestEntities.CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result)
        .containsExactlyEntriesIn(
            ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
  }

  @Test
  void upsertClients_hostfullyBlobSignificantlyAltered_noEffect() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expectedClient = TestEntities.CLIENT_ALT.cloneWithId(TestEntities.CLIENT.id());
    var expectedOwner =
        new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("commissionRate", 85));
    ktdb.upsertClients(ImmutableMap.of(expectedOwner, expectedClient));

    ImmutableMap<HostfullyOwner, Client> result = ktdb.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(expectedOwner, expectedClient));
  }

  @Test
  void upsertBookings_insignificantlyAlteredLead_nothingDone() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            TestEntities.Hostfully.LEAD
                .blob()
                .withProperty("extraInfo", "something something")
                .getAsJsonObject());

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(modified, Optional.empty()), TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_significantlyAlteredLead_leadUpdated() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            TestEntities.Hostfully.LEAD
                .blob()
                .withProperty("checkInDate", "2020-12-25")
                .getAsJsonObject());

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(modified, Optional.empty()), TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(new FromDb.BookingHostfully(TestEntities.BOOKING, modified, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(2);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_unchangedLeadNoOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_unchangedLeadInsignificantlyAlteredOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD, Optional.of(TestEntities.Hostfully.ORDER)),
            TestEntities.BOOKING));
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            TestEntities.Hostfully.ORDER.orderId(),
            TestEntities.Hostfully.LEAD.id(),
            TestEntities.Hostfully.ORDER.blob().withProperty("extraInfo", "something added"));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.of(modified)),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  @Test
  void upsertBookings_unchangedLeadImpactfullyAlteredOrder_orderAndBookingUpdated() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD, Optional.of(TestEntities.Hostfully.ORDER)),
            TestEntities.BOOKING));
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            TestEntities.Hostfully.ORDER.orderId(),
            TestEntities.Hostfully.LEAD.id(),
            TestEntities.Hostfully.ORDER.blob().withProperty("total", "1023.45"));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.of(modified)),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.of(modified)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(2);
  }

  @Test
  void upsertBookings_unchangedLeadCreatedOrder_orderInserted() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> before =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    assertThat(before)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
  }

  @Test
  void upsertBookings_unchangedLeadUnchangedOrder_nothingDone() {
    assertThat(ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> before =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    assertThat(before)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));

    ktdb.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        ktdb.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisionCount = countHostfullyLeadRevisions();
    int resultOrderRevisionCount = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING,
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisionCount).isEqualTo(1);
    assertThat(resultOrderRevisionCount).isEqualTo(1);
  }

  @Test
  void upsertRealties_newRealty_realtyInserted() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_ownerChanged_ownerUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(
        ImmutableMap.of(
            TestEntities.Hostfully.OWNER,
            TestEntities.CLIENT,
            TestEntities.Hostfully.OWNER_ALT,
            TestEntities.CLIENT_ALT));
    var clientsCreated = ktdb.getClientsHostfully();
    assertThat(clientsCreated)
        .containsExactlyEntriesIn(
            ImmutableMap.of(
                TestEntities.Hostfully.OWNER,
                TestEntities.CLIENT,
                TestEntities.Hostfully.OWNER_ALT,
                TestEntities.CLIENT_ALT));
    var realtyExpectedAtFirst =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> realtyAtFirst =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    assertThat(realtyAtFirst).hasValue(realtyExpectedAtFirst);
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY_WITH_ALT_OWNER,
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER.id(),
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER.blob().orElseThrow());

    ktdb.upsertRealties(
        ImmutableMap.of(
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER, TestEntities.REALTY_WITH_ALT_OWNER));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_unchanged_nothingDone() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    assertThat(ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id())).hasValue(expected);

    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_changedRealtyName_realtyUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var before =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    assertThat(ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id())).hasValue(before);
    var property =
        TestEntities.Hostfully.PROPERTY.withBlob(
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow().withProperty("a", "b"));
    var realty = TestEntities.REALTY.withName("foo");
    var expected =
        new FromDb.RealtyHostfully(
            realty, TestEntities.Hostfully.PROPERTY.id(), property.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(property, realty));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlob_blobUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var vanilla =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    assertThat(ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id())).hasValue(vanilla);
    var property =
        TestEntities.Hostfully.PROPERTY.withBlob(
            TestEntities.Hostfully.PROPERTY
                .blob()
                .orElseThrow()
                .withProperty("new info", 5)
                .withProperty("name", "hallo"));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY.withName("hallo"),
            TestEntities.Hostfully.PROPERTY.id(),
            property.blob().orElseThrow());

    ktdb.upsertRealties(ImmutableMap.of(property, TestEntities.REALTY.withName("hallo")));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlobButNotRealty_nothingUpdated() {
    assertThat(ktdb.getRealtiesHostfully()).isEmpty();
    ktdb.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY.id(),
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow());
    ktdb.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY, TestEntities.REALTY));
    assertThat(ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id())).hasValue(expected);
    var property =
        TestEntities.Hostfully.PROPERTY.withBlob(
            TestEntities.Hostfully.PROPERTY.blob().orElseThrow().withProperty("new info", 5));

    ktdb.upsertRealties(ImmutableMap.of(property, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        ktdb.getRealtyHostfully(TestEntities.Hostfully.PROPERTY.id());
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
                .map(ImportSpecAndState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState expected = TestEntities.createInProgressImportState(requestId);

    ktdbAll.of(TestEntities.SOMEBODY).updateImport(expected);

    final ImmutableSet<ImportState> result =
        ktdbAll.getUnderwayImports().stream()
            .map(ImportSpecAndState::state)
            .collect(toImmutableSet());
    assertThat(result).containsExactlyElementsIn(ImmutableSet.of(expected));
  }

  @Test
  void updateImport_successThenFailure_succeededEverFieldIsStillTrue() {
    assertThat(
            ktdbAll.getUnstartedImports().stream()
                .map(ImportSpecAndState::state)
                .map(ImportState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImportStatus.NOT_YET_STARTED));
    final ImportState success =
        TestEntities.createInProgressImportState(requestId)
            .withStatus(ImportSuccess.SUCCESS, ImportStatus.TERMINATED);
    final ImportState failure =
        TestEntities.createInProgressImportState(requestId)
            .withStatus(ImportSuccess.NON_SUCCESS, ImportStatus.TERMINATED);

    ktdbAll.of(TestEntities.SOMEBODY).updateImport(success);
    ktdbAll.of(TestEntities.SOMEBODY).updateImport(failure);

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

  @Test
  void insertRefreshRequestsIfAbsent__success() {
    ktdbAll.of(TestEntities.SOMEBODY).insertAttemptRequestIfAbsent(TestEntities.REFRESH_REQUEST_2);

    ImmutableList<ImportAttempt> refreshes = ktdbAll.getImportAttempts();
    Optional<ImportAttempt> refresh =
        ktdbAll.getImportAttempt(TestEntities.REFRESH_REQUEST_2.requestId());

    assertThat(refreshes.stream().map(ImportAttempt::request).collect(toImmutableList()))
        .containsExactlyElementsIn(ImmutableList.of(TestEntities.REFRESH_REQUEST_2));
    assertThat(refresh.map(ImportAttempt::request)).hasValue(TestEntities.REFRESH_REQUEST_2);
    assertThat(
            refreshes.stream().collect(toImmutableMap(r1 -> r1, ImportAttempt::isFirstTimeImport)))
        .containsExactlyEntriesIn(refreshes.stream().collect(toImmutableMap(r -> r, r -> true)));
    assertThat(
            refreshes.stream()
                .collect(toImmutableMap(r1 -> r1, r -> r.state().whenAckedByIgnite())))
        .containsExactlyEntriesIn(
            refreshes.stream().collect(toImmutableMap(r -> r, r -> Optional.empty())));
    assertThat(refreshes.stream().collect(toImmutableMap(r1 -> r1, r -> r.state().whenEnded())))
        .containsExactlyEntriesIn(
            refreshes.stream().collect(toImmutableMap(r -> r, r -> Optional.empty())));
  }

  @Test
  void insertRefreshRequestsIfAbsent__oneIsRedundant_otherStillSucceeds() {
    ktdbAll.of(TestEntities.SOMEBODY).insertAttemptRequestIfAbsent(TestEntities.REFRESH_REQUEST);
    ktdbAll.of(TestEntities.SOMEBODY).insertAttemptRequestIfAbsent(TestEntities.REFRESH_REQUEST);
    ktdbAll
        .of(TestEntities.SOMEBODY_ELSE)
        .insertAttemptRequestIfAbsent(TestEntities.REFRESH_REQUEST_2);

    ImmutableList<ImportAttempt> refreshes = ktdbAll.getImportAttempts();

    assertThat(refreshes.stream().map(ImportAttempt::request).collect(toImmutableList()))
        .containsExactlyElementsIn(
            ImmutableList.of(TestEntities.REFRESH_REQUEST, TestEntities.REFRESH_REQUEST_2));
  }

  @AfterEach
  void tearDown() {
    jdbi.useHandle(
        handle ->
            KtdbTestSupport.TABLES_TO_NUKE.forEach(
                table -> {
                  try {
                    handle.createUpdate("DELETE FROM %s WHERE true".formatted(table)).execute();
                  } catch (Exception e) {
                    logger.atSevere().withCause(e).log("could not delete from %s", table);
                  }
                }));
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
