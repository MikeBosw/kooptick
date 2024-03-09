package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;
import static com.google.common.truth.Truth.assertThat;
import static com.google.common.truth.Truth8.assertThat;
import static com.kooptick.jooptick.common.testing.TestEntities.*;
import static org.junit.jupiter.api.Assertions.fail;

import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableListMultimap;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.inject.Injector;
import com.kooptick.jooptick.common.testing.TestEntities;
import com.kooptick.jooptick.common.testing.TestIds;
import com.kooptick.jooptick.entity.*;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.email.InvoiceEmailKooptianHistory;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.entity.stripe.*;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionBuilder;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.modules.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.jdbi.JdbiCredentialsBuilder;
import com.loopathena.scaffold.common.jdbi.JdbiFactory;
import com.loopathena.scaffold.common.jdbi.JdbiFlagz;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.time.testing.FakeClock;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.jdbi.v3.core.Jdbi;
import org.jetbrains.annotations.NotNull;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class KtdbTest {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();

  private Ktdb ktdbAll;
  private Ktdb ktdbAllRestricted;
  private Jdbi jdbi;
  private FakeClock clock;
  private Ktdb.DbOfKooptian k1db;
  private Ktdb.DbOfKooptian k2db;
  private Gson gson;

  @BeforeEach
  void setUp() {
    Injector injector = Modules.injector(Env.TEST, App.JOOPTICK_IGNITE);
    jdbi = injector.getInstance(Jdbi.class);
    KtdbTestSupport.nukeTestTables(jdbi);
    gson = injector.getInstance(Gson.class);
    var hostfullyCredentials = injector.getInstance(HostfullyCredentialsManager.class);
    JdbiFactory jdbiFactory = injector.getInstance(JdbiFactory.class);
    Jdbi jdbiRestricted =
        jdbiFactory.create(
            JdbiCredentialsBuilder.builder()
                .host(JdbiFlagz.DB_HOST.get())
                .db(JdbiFlagz.DB_DATABASE.get())
                .user("webhook_stripe_rw")
                .pass("")
                .build());
    ktdbAllRestricted =
        new Ktdb(
            injector.getInstance(Startup.class),
            injector.getInstance(Shutdown.class),
            jdbiRestricted,
            injector.getInstance(Gson.class),
            App.JOOPTICK_IGNITE,
            Env.TEST,
            clock,
            hostfullyCredentials);
    ktdbAll = injector.getInstance(Ktdb.class);
    clock = injector.getInstance(FakeClock.class);
    clock.freeze();
    k1db = ktdbAll.of(TestEntities.SOMEBODY);
    k2db = ktdbAll.of(TestEntities.SOMEBODY_ELSE);
    if ("true".equals(System.getenv("NO_FAKE_DATA"))) {
      return;
    }
    KtdbTestSupport.insertTestData(jdbi, ktdbAll, clock);
  }

  @Test
  void upsertBookings_absentBooking_bookingInserted() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  private int countHostfullyLeadRevisions() {
    return countRevisions("hostfully_booking_lead_revision");
  }

  private int countHostfullyOrderRevisions() {
    return countRevisions("hostfully_booking_order_revision");
  }

  private int countRevisions(String table) {
    return jdbi.withHandle(
        h ->
            h.createQuery("SELECT COUNT(*) FROM %s".formatted(table)).mapTo(Integer.class).stream()
                .findFirst()
                .orElseThrow());
  }

  @Test
  void findKooptian_success() {
    Optional<Kooptian> result = ktdbAll.findKooptian(TestEntities.SOMEBODY.username());

    assertThat(result).hasValue(TestEntities.SOMEBODY);
  }

  @Test
  void findKooptianByStripeCustomerId_matches_success() {
    Optional<Kooptian> result =
        ktdbAll.findKooptianByStripeCustomerId(
            TestEntities.SOMEBODY_ELSE.stripeCustomer().orElseThrow());

    assertThat(result).hasValue(TestEntities.SOMEBODY_ELSE);
  }

  @Test
  void findKooptianByStripeCustomerId_noMatch_nothingFound() {
    Optional<Kooptian> result =
        ktdbAll.findKooptianByStripeCustomerId(new StripeCustomer("nonsense"));

    assertThat(result).isEmpty();
  }

  @Test
  void getKooptians_success() {
    ImmutableList<Kooptian> kooptians = ktdbAll.getKooptians();

    assertThat(kooptians).containsExactlyElementsIn(ImmutableList.of(SOMEBODY, SOMEBODY_ELSE));
  }

  @Test
  void getEmailsRequested_success() {
    setUpInvoiceEmail();

    ImmutableList<InvoiceEmailKooptianHistory> result = ktdbAll.getEmailsUnterminated();

    assertThat(result).hasSize(1);
    assertThat(result.getFirst().history().acks()).isEmpty();
  }

  private void setUpInvoiceEmail() {
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t -> {
                  t.createUpdate(
                          """
INSERT INTO booking_valuation (id, net_income_formula, named_fee_formulas, field_names, kooptian_id)
VALUES (:id, '{"x": 1}'::jsonb, '{"a": 5}'::jsonb, '{"someField"}'::text[], :kooptian_id);
""")
                      .bind("kooptian_id", TestEntities.SOMEBODY.id())
                      .bind("id", TestIds.BOOKING_VALUATION_UUID_A)
                      .execute();
                  t.createUpdate(
                          """
INSERT INTO invoice_valuation (id, formula, kooptian_id, is_default) VALUES (
:id, '{"a":1}'::jsonb, :kooptian_id, true
);
""")
                      .bind("id", TestIds.INVOICE_VALUATION_UUID_A)
                      .bind("kooptian_id", TestEntities.SOMEBODY.id())
                      .execute();
                  t.createUpdate(
                          """
-- noinspection SqlInsertValues
INSERT INTO invoice (
id,
client_id,
name,
default_booking_valuation_id,
invoice_valuation_id
) VALUES (
:id,
:client_id,
'some invoice',
:default_booking_valuation_id,
:invoice_valuation_id
)
""")
                      .bind("id", TestIds.INVOICE_UUID_A)
                      .bind("default_booking_valuation_id", TestIds.BOOKING_VALUATION_UUID_A)
                      .bind("invoice_valuation_id", TestIds.INVOICE_VALUATION_UUID_A)
                      .bind("client_id", TestEntities.CLIENT.id())
                      .execute();
                  t.createUpdate(
                          """
-- noinspection SqlInsertValues
INSERT INTO invoice_email (
id, invoice_id, batch_id, pdf_spec, terminated
) VALUES (
:id, :invoice_id, :batch_id, '{}'::jsonb, false
)
""")
                      .bind("id", TestIds.INVOICE_EMAIL_UUID_A)
                      .bind("invoice_id", TestIds.INVOICE_UUID_A)
                      .bind("batch_id", TestIds.INVOICE_EMAIL_BATCH_UUID_A)
                      .execute();
                }));
  }

  @Test
  void updateEmails_success() {
    setUpInvoiceEmail();
    InvoiceEmailId id = new InvoiceEmailId(TestIds.INVOICE_EMAIL_UUID_A);
    assertThat(k1db.getInvoiceEmail(id).orElseThrow().history().acks()).isEmpty();
    InvoiceEmail.Update update =
        k1db.getInvoiceEmail(id)
            .orElseThrow()
            .email()
            .update((e) -> e.withAck(Instant.EPOCH).withSuccess(Instant.EPOCH.plusSeconds(1)));

    k1db.updateEmailState(update);
    Optional<InvoiceEmailKooptianHistory> result = k1db.getInvoiceEmail(id);

    assertThat(result.map(r -> r.history().acks())).hasValue(ImmutableList.of(Instant.EPOCH));
  }

  @Test
  void destroyRequestIfPresent_success() {
    ImmutableSet<ImpSpec> precondition =
        ktdbAll.getUnstartedImps().stream()
            .map(ImpSpecAndState::request)
            .filter(request -> request.equals(TestEntities.IMPORT_SPEC_1))
            .collect(toImmutableSet());
    assertThat(precondition).containsExactlyElementsIn(ImmutableSet.of(TestEntities.IMPORT_SPEC_1));

    ktdbAll.admin().destroyRequestIfPresent(TestEntities.IMPORT_SPEC_1);
    ImmutableSet<ImpSpec> result =
        ktdbAll.getUnstartedImps().stream()
            .map(ImpSpecAndState::request)
            .filter(request -> request.equals(TestEntities.IMPORT_SPEC_1))
            .collect(toImmutableSet());

    assertThat(result).isEmpty();
  }

  @Test
  void upsertClients_success() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = k1db.getClientsHostfully();

    assertThat(result)
        .containsExactlyEntriesIn(
            ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
  }

  @Test
  void upsertClients_hostfullyBlobInsignificantlyAltered_noEffect() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertClients(
        ImmutableMap.of(
            new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("irrelevant", 5)),
            TestEntities.CLIENT));

    ImmutableMap<HostfullyOwner, Client> result = k1db.getClientsHostfully();

    assertThat(result)
        .containsExactlyEntriesIn(
            ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
  }

  @Test
  void upsertClients_clientNotInHostfully_clientMarkedArchived() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertClients(
        ImmutableMap.of(
            new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("irrelevant", 5)),
            TestEntities.CLIENT));
    k2db.upsertClients(
        ImmutableMap.of(new HostfullyOwner(Hostfully.OWNER_ALT.blob()), TestEntities.CLIENT_ALT));
    assertThat(k1db.getClientsHostfully())
        .containsExactlyEntriesIn(
            ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    assertThat(k2db.getClientsHostfully())
        .containsExactlyEntriesIn(
            ImmutableMap.of(
                new HostfullyOwner(Hostfully.OWNER_ALT.blob()), TestEntities.CLIENT_ALT));

    k1db.upsertClients(ImmutableMap.of());

    assertThat(k1db.getClientsHostfully())
        .containsExactlyEntriesIn(
            ImmutableMap.of(
                TestEntities.Hostfully.OWNER,
                ClientBuilder.from(TestEntities.CLIENT).withDisabledByVendor(true)));
    assertThat(k2db.getClientsHostfully())
        .containsExactlyEntriesIn(
            ImmutableMap.of(
                new HostfullyOwner(Hostfully.OWNER_ALT.blob()), TestEntities.CLIENT_ALT));
  }

  @Test
  void upsertClients_hostfullyBlobSignificantlyAltered_clientUpdated() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    HostfullyOwner expectedOwner =
        new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("commissionRate", 58));
    Client expectedClient =
        ClientBuilder.from(TestEntities.CLIENT_ALT)
            .with()
            .id(TestEntities.CLIENT.id())
            .commissionRate(Optional.of(new BigDecimal("0.42")))
            .build();

    k1db.upsertClients(ImmutableMap.of(expectedOwner, expectedClient));
    ImmutableMap<HostfullyOwner, Client> result = k1db.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(expectedOwner, expectedClient));
  }

  @Test
  void upsertClients_hostfullyBlobSignificantlyAltered_clientNameUpdated() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    HostfullyOwner owner =
        new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("firstName", "Hilda"));
    Client client = ClientBuilder.from(TestEntities.CLIENT).withFirstName("Hilda");

    k1db.upsertClients(ImmutableMap.of(owner, client));
    ImmutableMap<HostfullyOwner, Client> result = k1db.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(owner, client));
  }

  @Test
  void upsertClients_hostfullyBlobSignificantlyAlteredButClientNot_noEffect() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    Client expectedClient =
        ClientBuilder.from(TestEntities.CLIENT_ALT).with().id(TestEntities.CLIENT.id()).build();
    HostfullyOwner expectedOwner =
        new HostfullyOwner(TestEntities.Hostfully.OWNER.blob().withProperty("commissionRate", 85));

    k1db.upsertClients(ImmutableMap.of(expectedOwner, expectedClient));
    ImmutableMap<HostfullyOwner, Client> result = k1db.getClientsHostfully();

    assertThat(result).containsExactlyEntriesIn(ImmutableMap.of(expectedOwner, expectedClient));
  }

  @Test
  void upsertBookings_insignificantlyAlteredLead_nothingDone() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            TestEntities.Hostfully.LEAD
                .blob()
                .withProperty("extraInfo", "something something")
                .getAsJsonObject());

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(modified, Optional.empty()), TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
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
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            TestEntities.Hostfully.LEAD
                .blob()
                .withProperty("checkInDate", "2020-12-25")
                .withProperty("status", "ARCHIVED")
                .getAsJsonObject());

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(modified, Optional.empty()), TestEntities.BOOKING_ARCHIVED));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(TestEntities.BOOKING_ARCHIVED, modified, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(2);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_leadGoesFromCancelToArchived_bookingStaysCancelled() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD_CANCELLED.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD_CANCELLED, Optional.empty()),
            TestEntities.BOOKING_CANCELLED));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD_CANCELLED.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING_CANCELLED,
                TestEntities.Hostfully.LEAD_CANCELLED,
                Optional.empty()));
    HostfullyLead modified =
        new HostfullyLead(
            TestEntities.Hostfully.LEAD_CANCELLED
                .blob()
                .withProperty("checkInDate", "2020-12-25")
                .withProperty("status", "ARCHIVED")
                .getAsJsonObject());

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(modified, Optional.empty()), TestEntities.BOOKING_ARCHIVED));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING_CANCELLED, modified, Optional.empty()));
    assertThat(resultLeadRevisions).isEqualTo(2);
    assertThat(resultOrderRevisions).isEqualTo(0);
  }

  @Test
  void upsertBookings_unchangedLeadNoOrder_nothingDone() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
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
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD, Optional.of(TestEntities.Hostfully.ORDER)),
            TestEntities.BOOKING));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            TestEntities.Hostfully.ORDER.orderId(),
            TestEntities.Hostfully.LEAD.id(),
            TestEntities.Hostfully.ORDER.blob().withProperty("extraInfo", "something added"));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.of(modified)),
            TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
  }

  @Test
  void upsertBookings_unchangedLeadImpactfullyAlteredOrder_orderAndBookingUpdated() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD, Optional.of(TestEntities.Hostfully.ORDER)),
            TestEntities.BOOKING.withRevenue(100000)));
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id()))
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    HostfullyOrder modified =
        new HostfullyOrder(
            TestEntities.Hostfully.ORDER.orderId(),
            TestEntities.Hostfully.LEAD.id(),
            TestEntities.Hostfully.ORDER.blob().withProperty("total", "1023.45"));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.of(modified)),
            TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(102345),
                TestEntities.Hostfully.LEAD,
                Optional.of(modified)));
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(2);
  }

  @Test
  void upsertBookings_unchangedLeadCreatedOrder_orderInserted() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> before =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    assertThat(before)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();

    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
  }

  @Test
  void upsertBookings_unchangedLeadOrderFeesManuallyAltered_bookingUpdated() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(TestEntities.Hostfully.LEAD, Optional.empty()),
            TestEntities.BOOKING));
    Optional<FromDb.BookingHostfully> before =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    assertThat(before)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING, TestEntities.Hostfully.LEAD, Optional.empty()));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> afterInsertion =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisions = countHostfullyLeadRevisions();
    int resultOrderRevisions = countHostfullyOrderRevisions();
    assertThat(resultLeadRevisions).isEqualTo(1);
    assertThat(resultOrderRevisions).isEqualTo(1);
    assertThat(afterInsertion)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    record HostfullyFeeJson(String name, String amount) {}
    ImmutableList<HostfullyFeeJson> newFeesJson =
        ImmutableList.of(new HostfullyFeeJson("Hotel Occupancy Privilege Tax", "$1.34"));
    ImmutableJsonObject newOrderBlob =
        Hostfully.ORDER.blob().with("orderFees", gson.toJsonTree(newFeesJson));
    Integer count =
        jdbi.withHandle(
            h ->
                h.createUpdate(
                        """
                        UPDATE hostfully_booking_order SET blob = :blob::jsonb
                        WHERE hostfully_id = :id
                        """)
                    .bind("id", Hostfully.ORDER.orderId().orElseThrow().value())
                    .bind("blob", newOrderBlob.toString())
                    .execute());
    assertThat(count).isEqualTo(1);
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD,
                Optional.of(new HostfullyOrder(newOrderBlob.getAsJsonObject()))),
            TestEntities.BOOKING.withRevenue(100000)));
    jdbi.withHandle(
        h ->
            h.createUpdate(
                    "INSERT INTO raw_json (blob) VALUES ('[]'::jsonb) ON CONFLICT DO NOTHING")
                .execute());
    jdbi.withHandle(
        h ->
            h.createUpdate(
                    """
UPDATE booking SET named_fees_blob_id = (SELECT id FROM raw_json WHERE blob = '[]'::jsonb)
""")
                .execute());
    String namedFeesBefore =
        jdbi.withHandle(
            h ->
                h.createQuery(
                        """
SELECT j.blob::text FROM booking b INNER JOIN raw_json j ON b.named_fees_blob_id = j.id
""")
                    .mapTo(String.class)
                    .findOne()
                    .orElseThrow());
    assertThat(namedFeesBefore).isEqualTo("[]");

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            new HostfullyLeadAndOrder(
                TestEntities.Hostfully.LEAD,
                Optional.of(new HostfullyOrder(newOrderBlob.getAsJsonObject()))),
            TestEntities.BOOKING.withRevenue(100000)));
    String result =
        jdbi.withHandle(
            h ->
                h.createQuery(
                        """
SELECT j.blob::text FROM booking b INNER JOIN raw_json j ON b.named_fees_blob_id = j.id
""")
                    .mapTo(String.class)
                    .findOne()
                    .orElseThrow());

    assertThat(result).isNotEqualTo("[]");
  }

  @Test
  void upsertBookings_unchangedLeadUnchangedOrder_nothingDone() {
    assertThat(k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id())).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> before =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    assertThat(before)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));

    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(
            TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING.withRevenue(100000)));
    Optional<FromDb.BookingHostfully> result =
        k1db.getBookingHostfully(TestEntities.Hostfully.LEAD.id());
    int resultLeadRevisionCount = countHostfullyLeadRevisions();
    int resultOrderRevisionCount = countHostfullyOrderRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.BookingHostfully(
                TestEntities.BOOKING.withRevenue(100000),
                TestEntities.Hostfully.LEAD,
                Optional.of(TestEntities.Hostfully.ORDER)));
    assertThat(resultLeadRevisionCount).isEqualTo(1);
    assertThat(resultOrderRevisionCount).isEqualTo(1);
  }

  @Test
  void upsertRealties_newRealty_realtyInserted() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());

    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  private int countKooptickRealtyRevisions() {
    return countRevisions("realty_revision");
  }

  private int countHostfullyRealtyRevisions() {
    return countRevisions("hostfully_realty_revision");
  }

  @Test
  void getRealtiesActiveBetween_success() throws InterruptedException {
    Instant dbTs1 = getDbNow();
    Thread.sleep(50);
    upsertRealties_ownerChanged_ownerUpdatedAndBookingUpdated();
    Instant dbTs2 = getDbNow();
    Thread.sleep(50);
    jdbi.useHandle(h -> h.createUpdate("UPDATE realty SET disabled_by_vendor = TRUE;").execute());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_B, TestEntities.REALTY_B));
    Instant dbTs3 = getDbNow();
    Thread.sleep(50);
    jdbi.useHandle(h -> h.createUpdate("UPDATE realty SET disabled_by_vendor = TRUE;").execute());
    Instant dbTs4 = getDbNow();
    Thread.sleep(50);
    jdbi.useHandle(h -> h.createUpdate("UPDATE realty SET disabled_by_vendor = FALSE;").execute());
    Instant dbTs5 = getDbNow();
    ImmutableSet<UUID> before =
        k1db.getRealtiesActiveBetween(dbTs1, dbTs1.plus(Duration.ofMillis(40)));
    ImmutableSet<UUID> active =
        k1db.getRealtiesActiveBetween(dbTs2, dbTs2.plus(Duration.ofMillis(40)));
    ImmutableSet<UUID> wounds =
        k1db.getRealtiesActiveBetween(dbTs3, dbTs3.plus(Duration.ofMillis(40)));
    ImmutableSet<UUID> killed =
        k1db.getRealtiesActiveBetween(dbTs4, dbTs4.plus(Duration.ofMillis(40)));
    ImmutableSet<UUID> reborn = k1db.getRealtiesActiveBetween(dbTs4, dbTs5);
    ImmutableSet<UUID> entire = k1db.getRealtiesActiveBetween(dbTs1, dbTs5);
    ImmutableSet<UUID> tillTheEndOfTime = k1db.getRealtiesActiveBetween(dbTs1, Optional.empty());
    assertThat(before).containsExactly();
    assertThat(active).containsExactly(TestIds.REALTY_UUID_A);
    assertThat(wounds).containsExactly(TestIds.REALTY_UUID_B);
    assertThat(killed).containsExactly();
    assertThat(reborn).containsExactly(TestIds.REALTY_UUID_A, TestIds.REALTY_UUID_B);
    assertThat(entire).containsExactly(TestIds.REALTY_UUID_A, TestIds.REALTY_UUID_B);
    assertThat(tillTheEndOfTime).containsExactly(TestIds.REALTY_UUID_A, TestIds.REALTY_UUID_B);
  }

  @NotNull
  private Instant getDbNow() {
    return jdbi.withHandle(
        h -> h.createQuery("SELECT now();").mapTo(Instant.class).findOne().orElseThrow());
  }

  @Test
  void upsertRealties_ownerChanged_ownerUpdatedAndBookingUpdated() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(
        ImmutableMap.of(
            TestEntities.Hostfully.OWNER,
            TestEntities.CLIENT,
            TestEntities.Hostfully.OWNER_ALT,
            TestEntities.CLIENT_ALT));
    var clientsCreated = k1db.getClientsHostfully();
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
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> realtyAtFirst =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    assertThat(realtyAtFirst).hasValue(realtyExpectedAtFirst);
    k1db.upsertBookings(
        TestEntities.REALTY,
        ImmutableMap.of(TestEntities.Hostfully.LEAD_AND_ORDER, TestEntities.BOOKING));
    long bookingRealtyRevisionAtFirst = getRealtyRevision(TestEntities.BOOKING);
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY_WITH_ALT_OWNER,
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER.id(),
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER.blob().orElseThrow());

    k1db.upsertRealties(
        ImmutableMap.of(
            TestEntities.Hostfully.PROPERTY_WITH_ALT_OWNER, TestEntities.REALTY_WITH_ALT_OWNER));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();
    long bookingRealtyRevision = getRealtyRevision(TestEntities.BOOKING);

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
    assertThat(bookingRealtyRevision).isGreaterThan(bookingRealtyRevisionAtFirst);
  }

  @SuppressWarnings("SameParameterValue")
  @NotNull
  private Long getRealtyRevision(Booking booking) {
    return jdbi.withHandle(
        h ->
            h.createQuery("SELECT realty_revision FROM booking WHERE id = :id")
                .bind("id", booking.id())
                .map(r -> r.getColumn("realty_revision", Long.class))
                .one());
  }

  @Test
  void upsertRealties_unchanged_nothingDone() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    assertThat(k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id())).hasValue(expected);

    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(1);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(1);
  }

  @Test
  void upsertRealties_realtyNotInHostfully_realtyMarkedDisabledByVendor() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    k2db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER_ALT, TestEntities.CLIENT_ALT));
    var original =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    k2db.upsertRealties(
        ImmutableMap.of(TestEntities.Hostfully.PROPERTY_B, TestEntities.REALTY_B_WITH_ALT_OWNER));
    assertThat(k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id())).hasValue(original);
    var originalAlt =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY_B_WITH_ALT_OWNER,
            TestEntities.Hostfully.PROPERTY_B.id(),
            TestEntities.Hostfully.PROPERTY_B.blob().orElseThrow());
    assertThat(k2db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_B.id()))
        .hasValue(originalAlt);

    k1db.upsertRealties(ImmutableMap.of());
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result)
        .hasValue(
            new FromDb.RealtyHostfully(
                TestEntities.REALTY_DISABLED,
                TestEntities.Hostfully.PROPERTY_A.id(),
                TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow()));
    assertThat(resultKooptickRealtyRevisions).isEqualTo(3);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(2);
    assertThat(k2db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_B.id()))
        .hasValue(originalAlt);
  }

  @Test
  void upsertRealties_changedRealtyName_realtyUpdated() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var before =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    assertThat(k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id())).hasValue(before);
    var property =
        TestEntities.Hostfully.PROPERTY_A.withBlob(
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow().withProperty("a", "b"));
    var realty = TestEntities.REALTY.withName("foo");
    var expected =
        new FromDb.RealtyHostfully(
            realty, TestEntities.Hostfully.PROPERTY_A.id(), property.blob().orElseThrow());

    k1db.upsertRealties(ImmutableMap.of(property, realty));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlob_blobUpdated() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var vanilla =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    assertThat(k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id())).hasValue(vanilla);
    var property =
        TestEntities.Hostfully.PROPERTY_A.withBlob(
            TestEntities.Hostfully.PROPERTY_A
                .blob()
                .orElseThrow()
                .withProperty("new info", 5)
                .withProperty("name", "hallo"));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY.withName("hallo"),
            TestEntities.Hostfully.PROPERTY_A.id(),
            property.blob().orElseThrow());

    k1db.upsertRealties(ImmutableMap.of(property, TestEntities.REALTY.withName("hallo")));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
    int resultKooptickRealtyRevisions = countKooptickRealtyRevisions();
    int resultHostfullyRealtyRevisions = countHostfullyRealtyRevisions();

    assertThat(result).hasValue(expected);
    assertThat(resultKooptickRealtyRevisions).isEqualTo(2);
    assertThat(resultHostfullyRealtyRevisions).isEqualTo(2);
  }

  @Test
  void upsertRealties_changedPropertyBlobButNotRealty_nothingUpdated() {
    assertThat(k1db.getRealtiesHostfully()).isEmpty();
    k1db.upsertClients(ImmutableMap.of(TestEntities.Hostfully.OWNER, TestEntities.CLIENT));
    var expected =
        new FromDb.RealtyHostfully(
            TestEntities.REALTY,
            TestEntities.Hostfully.PROPERTY_A.id(),
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow());
    k1db.upsertRealties(ImmutableMap.of(TestEntities.Hostfully.PROPERTY_A, TestEntities.REALTY));
    assertThat(k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id())).hasValue(expected);
    var property =
        TestEntities.Hostfully.PROPERTY_A.withBlob(
            TestEntities.Hostfully.PROPERTY_A.blob().orElseThrow().withProperty("new info", 5));

    k1db.upsertRealties(ImmutableMap.of(property, TestEntities.REALTY));
    Optional<FromDb.RealtyHostfully> result =
        k1db.getRealtyHostfully(TestEntities.Hostfully.PROPERTY_A.id());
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
            ktdbAll.getUnstartedImps().stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    final ImpState expected = TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1);

    k1db.updateImp(expected);
    ImmutableList<ImpSpecAndState> underway = ktdbAll.getUnderwayImps();
    final ImmutableSet<ImpState> result1 =
        underway.stream()
            .map(ImpSpecAndState::state)
            .map(i -> TestEntities.withUpdateTs(i, expected.lastUpdate()))
            .collect(toImmutableSet());
    Optional<Boolean> result2 =
        underway.stream().findFirst().map(s -> ktdbAll.isImpInProgress(s.request()));

    assertThat(result1).containsExactlyElementsIn(ImmutableSet.of(expected));
    assertThat(result2).hasValue(true);
  }

  @Test
  void updateImport_successThenFailure_succeededEverFieldIsStillTrue() {
    ImmutableList<ImpSpecAndState> unstartedImps = ktdbAll.getUnstartedImps();
    assertThat(
            unstartedImps.stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    final ImpState success =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
    final ImpState failure =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED);

    k1db.updateImp(success);
    k1db.updateImp(failure);
    Optional<Boolean> result1 =
        ktdbAll.getImpsTerminatedBefore(clock.rightNow().plusMillis(1)).stream()
            .filter(i -> i.request().id().value().equals(IMPORT_REQUEST_ID_1))
            .findAny()
            .map(ImpSpecAndState::succeededEver);
    Optional<Boolean> result2 =
        unstartedImps.stream().findAny().map(s -> ktdbAll.isImpInProgress(s.request()));

    assertThat(result1).hasValue(true);
    assertThat(result2).hasValue(false);
  }

  @Test
  void getImportStateHostfully_success() {
    assertThat(
            ktdbAll.getUnstartedImps().stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    final ImpState success =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
    final ImpState failure =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED);
    k1db.updateImp(success);
    // here I'm forcing the termination timestamp to a known value for test reliability.
    clock.rightNow();
    clock.freeze();
    Instant terminationTs = clock.rightNow();
    k1db.updateImp(failure);
    clock.thaw();

    Optional<ImpState> result = k1db.getImpStateHostfully(TestEntities.HOSTFULLY_API_KEY);

    assertThat(result)
        .hasValue(
            TestEntities.withTerminationTs(
                TestEntities.withUpdateTs(failure, result.map(ImpState::lastUpdate).orElseThrow()),
                terminationTs));
  }

  @Test
  void getImportStateLite_success() {
    ImmutableList<ImpSpecAndState> unstartedImps = ktdbAll.getUnstartedImps();
    assertThat(
            unstartedImps.stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    ImpSpec spec = unstartedImps.stream().findFirst().orElseThrow().request();
    final ImpState success =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
    final ImpState failure =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED);
    k1db.updateImp(success);
    // here I'm forcing the termination timestamp to a known value for test reliability.
    clock.rightNow();
    clock.freeze();
    Instant terminationTs = clock.rightNow();
    k1db.updateImp(failure);
    clock.thaw();

    Optional<ImpStateLite> result = ktdbAll.getImpStateLite(spec);

    assertThat(result)
        .hasValue(
            TestEntities.withTerminationTs(
                    TestEntities.withUpdateTs(
                        failure, result.map(ImpStateLite::lastUpdate).orElseThrow()),
                    terminationTs)
                .withoutFailures()
                .withoutBlobFromHostfully()
                .lite());
  }

  @Test
  void getImportsTerminatedBefore_comparedToGetLiteImportsTerminatedBefore_sameStuff() {
    assertThat(
            ktdbAll.getUnstartedImps().stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    final ImpState success =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
    final ImpState failure =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED);
    k1db.updateImp(success);
    k1db.updateImp(failure);

    ImmutableSet<ImpSpec> resultA =
        ktdbAll.getImpsTerminatedBefore(clock.rightNow().plusMillis(1)).stream()
            .map(ImpSpecAndState::request)
            .collect(toImmutableSet());
    ImmutableSet<ImpSpec> resultB =
        ktdbAll.getImpsTerminatedBefore(clock.rightNow().plusMillis(1)).stream()
            .map(ImpSpecAndState::request)
            .collect(toImmutableSet());

    assertThat(resultA).containsExactlyElementsIn(resultB);
  }

  @Test
  void insertAttemptRequestIfAbsent__success() {
    k2db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST_2);

    ImmutableList<ImpAttempt> attempts = ktdbAll.getImpAttempts();
    Optional<ImpAttempt> refresh =
        ktdbAll.getImpAttempt(TestEntities.REFRESH_REQUEST_2.requestId());

    assertThat(attempts.stream().map(ImpAttempt::request).collect(toImmutableList()))
        .containsExactlyElementsIn(ImmutableList.of(TestEntities.REFRESH_REQUEST_2));
    assertThat(refresh.map(ImpAttempt::request)).hasValue(TestEntities.REFRESH_REQUEST_2);
    assertThat(attempts.stream().collect(toImmutableMap(r1 -> r1, ImpAttempt::isFirstTimeImp)))
        .containsExactlyEntriesIn(
            attempts.stream().collect(toImmutableMap(r -> r, ignored -> true)));
    assertThat(
            attempts.stream().collect(toImmutableMap(r1 -> r1, r -> r.state().whenAckedByIgnite())))
        .containsExactlyEntriesIn(
            attempts.stream().collect(toImmutableMap(r -> r, ignored -> Optional.empty())));
    assertThat(attempts.stream().collect(toImmutableMap(r1 -> r1, r -> r.state().whenEnded())))
        .containsExactlyEntriesIn(
            attempts.stream().collect(toImmutableMap(r -> r, ignored -> Optional.empty())));
  }

  @Test
  void getKooptian_kooptianDisabled_success() {
    k2db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST_2);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t ->
                    t.createUpdate(
                            """
UPDATE kooptian SET enabled = FALSE;
""")
                        .execute()));

    ImmutableList<ImpAttempt> attempts = ktdbAll.getImpAttempts();

    assertThat(
            attempts.stream().map(a -> a.request().kooptian().enabled()).collect(toImmutableList()))
        .containsExactlyElementsIn(ImmutableList.of(false));
  }

  @Test
  void insertAttemptRequestIfAbsent__multipleInsertsWithOneRedundant_othersStillSucceed() {
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    k2db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST_2);

    ImmutableList<ImpAttempt> refreshes = ktdbAll.getImpAttempts();

    assertThat(refreshes.stream().map(ImpAttempt::request).collect(toImmutableList()))
        .containsExactlyElementsIn(
            ImmutableList.of(TestEntities.REFRESH_REQUEST, TestEntities.REFRESH_REQUEST_2));
  }

  @Test
  void updateAttemptRequest__success() {
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    ImpAttempt attempt = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST).orElseThrow();
    ImpAttempt.Update update =
        attempt.update(
            s -> s.withNewAck(Instant.EPOCH.plusSeconds(12), Instant.EPOCH.plusSeconds(132)));

    ImpAttempt.State result = k1db.updateAttemptState(update).state();

    assertThat(result).isEqualTo(update.to());
  }

  @Test
  void getImpAttemptHistory__success() {
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    ImpAttempt attempt = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST).orElseThrow();
    ImpAttempt.Update update =
        attempt.update(
            s ->
                s.withNewAck(Instant.EPOCH.plusSeconds(12), Instant.EPOCH.plusSeconds(132))
                    .withSuccess(Instant.EPOCH.plusSeconds(110)));
    ImmutableList<Instant> expected =
        ImmutableList.of(update.to().whenAckedByIgnite().orElseThrow());
    k1db.updateAttemptState(update);

    ImpAttempt.History result =
        ktdbAll.getImpAttemptHistory(TestEntities.SOMEBODY, Vendor.HOSTFULLY);

    assertThat(result.acks()).containsExactlyElementsIn(expected);
  }

  @Test
  void updateAttemptRequest_withRejection_importStatusChanges() {
    clock.freeze();
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    ImpAttempt initial = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST).orElseThrow();
    ImpAttempt intermediate =
        k1db.updateAttemptState(
            initial.update(
                s -> s.withNewAck(Instant.EPOCH.plusSeconds(12), Instant.EPOCH.plusSeconds(132))));
    k1db.updateImp(TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1));
    ImpState importPrecondition =
        k1db.getImpStateHostfully(TestEntities.HOSTFULLY_API_KEY).orElseThrow();
    assertThat(importPrecondition.status() == ImpStatus.IN_PROGRESS);

    k1db.updateAttemptState(intermediate.update(s -> s.withRejection(clock.rightNow(), "nooo")));
    ImpState result = k1db.getImpStateHostfully(TestEntities.HOSTFULLY_API_KEY).orElseThrow();

    assertThat(result)
        .isEqualTo(
            importPrecondition
                .withStatus(ImpSuccess.NON_SUCCESS, ImpStatus.TERMINATED)
                .withFailure("nooo")
                .setVersionAndLastUpdateForTest(Env.TEST, result.version(), result.lastUpdate()));
  }

  @Test
  void updateAttemptRequest_withSuccessStatus_importStatusChanges() {
    clock.freeze();
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    ImpAttempt initial = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST).orElseThrow();
    ImpAttempt intermediate =
        k1db.updateAttemptState(
            initial.update(
                s -> s.withNewAck(Instant.EPOCH.plusSeconds(12), Instant.EPOCH.plusSeconds(132))));
    k1db.updateImp(TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1));
    ImpState importPrecondition =
        k1db.getImpStateHostfully(TestEntities.HOSTFULLY_API_KEY).orElseThrow();
    assertThat(importPrecondition.status()).isSameInstanceAs(ImpStatus.IN_PROGRESS);
    assertThat(importPrecondition.successness()).isNotSameInstanceAs(ImpSuccess.SUCCESS);
    ImpAttempt.Update update = intermediate.update(s -> s.withSuccess(clock.rightNow()));
    ImpAttempt justBeforeUpdate = k1db.getImpAttempt(REFRESH_REQUEST).orElseThrow();
    assertThat(justBeforeUpdate.state()).isNotEqualTo(update.to());

    k1db.updateAttemptState(update);
    ImpState result1 = k1db.getImpStateHostfully(TestEntities.HOSTFULLY_API_KEY).orElseThrow();
    ImpAttempt result2 = k1db.getImpAttempt(REFRESH_REQUEST).orElseThrow();

    assertThat(result1)
        .isEqualTo(
            importPrecondition
                .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED)
                .setVersionAndLastUpdateForTest(Env.TEST, result1.version(), result1.lastUpdate()));
    assertThat(result2.state()).isEqualTo(update.to());
  }

  @Test
  void deleteAttemptIfPresent_success() {
    k1db.insertAttemptRequestUnlessPresent(TestEntities.REFRESH_REQUEST);
    ImpAttempt attempt = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST).orElseThrow();

    k1db.deleteAttemptIfPresent(attempt);
    Optional<ImpAttempt> result = k1db.getImpAttempt(TestEntities.REFRESH_REQUEST);

    assertThat(result).isEmpty();
  }

  @Test
  void getTimeZoneId_success() {
    Optional<ZoneId> zoneId = ktdbAll.getTimeZoneId(LAT, LNG);

    assertThat(zoneId).hasValue(TIME_ZONE_ID);
  }

  @Test
  void getTimeZones_success() {
    ImmutableSet<TimeZoneLatLng> timeZones = ktdbAll.getTimeZones();

    assertThat(timeZones)
        .containsExactlyElementsIn(ImmutableSet.of(new TimeZoneLatLng(TIME_ZONE_ID, LAT, LNG)));
  }

  @Test
  void getUnreportedKooptianAlerts_success() {
    ImmutableListMultimap<KooptianOrNot, Event> alerts = ktdbAll.getUnreportedAlerts();
    assertThat(
            alerts.asMap().entrySet().stream()
                .collect(
                    toImmutableMap(
                        Map.Entry::getKey,
                        e ->
                            e.getValue().stream()
                                .findFirst()
                                .map(v -> v.withPersisted(Instant.EPOCH))
                                .orElseThrow())))
        .containsExactlyEntriesIn(
            ImmutableMap.of(
                SOMEBODY,
                TestEntities.EVENT_KOOPTIAN,
                SOMEBODY_ELSE,
                TestEntities.EVENT_KOOPTIAN_BENIGN_BUT_WORTH_MENTIONING,
                Nobody.NOBODY,
                TestEntities.EVENT_SYSTEM));
  }

  @Test
  void getSingleAlert_success() {
    Event event = k1db.getEvent(TestEntities.EVENT_KOOPTIAN.id());
    assertThat(event).isEqualTo(withWhenPersisted(event, TestEntities.EVENT_KOOPTIAN));
  }

  @NotNull
  private Event withWhenPersisted(Event event, Event expected) {
    return event.whenPersisted().map(expected::withPersisted).orElse(expected);
  }

  @Test
  void updateSingleAlert_success() {
    Event event = k1db.getEvent(TestEntities.EVENT_KOOPTIAN.id());
    assertThat(event).isEqualTo(withWhenPersisted(event, TestEntities.EVENT_KOOPTIAN));

    k1db.upsertEvent(event.withReported(Instant.EPOCH.plus(Duration.ofMinutes(1))));
    Event result = k1db.getEvent(TestEntities.EVENT_KOOPTIAN.id());

    Event expected =
        TestEntities.EVENT_KOOPTIAN.withReported(Instant.EPOCH.plus(Duration.ofMinutes(1)));
    assertThat(result).isEqualTo(withWhenPersisted(event, expected));
  }

  @Test
  void updateSingleAlert_noKooptian_success() {
    Event event = ktdbAll.getSystemEvent(TestEntities.EVENT_SYSTEM.id());
    assertThat(event).isEqualTo(withWhenPersisted(event, TestEntities.EVENT_SYSTEM));

    ktdbAll.upsertEvent(event.withReported(Instant.EPOCH.plus(Duration.ofMinutes(1))));
    Event result = ktdbAll.getSystemEvent(TestEntities.EVENT_SYSTEM.id());

    Event expected =
        TestEntities.EVENT_SYSTEM.withReported(Instant.EPOCH.plus(Duration.ofMinutes(1)));
    assertThat(result).isEqualTo(withWhenPersisted(event, expected));
  }

  @Test
  void getStripeCustomer_absent_success() {
    Optional<StripeCustomer> result = ktdbAll.getKooptian(SOMEBODY.id()).stripeCustomer();

    assertThat(result).isEmpty();
  }

  @Test
  void updateStripeCustomerIfAbsent_absent_success() {
    Optional<StripeCustomer> stateBefore = ktdbAll.getKooptian(SOMEBODY.id()).stripeCustomer();
    assertThat(stateBefore).isEmpty();

    k1db.setStripeCustomerIfAbsent(TestEntities.STRIPE_CUSTOMER_ALT);
    Optional<StripeCustomer> stateAfter = ktdbAll.getKooptian(SOMEBODY.id()).stripeCustomer();

    assertThat(stateAfter).hasValue(TestEntities.STRIPE_CUSTOMER_ALT);
  }

  @Test
  void updateStripeCustomerIfAbsent_present_success() {
    assertThat(TestEntities.STRIPE_CUSTOMER).isNotEqualTo(STRIPE_CUSTOMER_ALT);
    Optional<StripeCustomer> stateBefore = ktdbAll.getKooptian(SOMEBODY_ELSE.id()).stripeCustomer();
    assertThat(stateBefore).hasValue(TestEntities.STRIPE_CUSTOMER);

    k2db.setStripeCustomerIfAbsent(TestEntities.STRIPE_CUSTOMER_ALT);
    Optional<StripeCustomer> stateAfter = ktdbAll.getKooptian(SOMEBODY_ELSE.id()).stripeCustomer();

    assertThat(stateAfter).hasValue(TestEntities.STRIPE_CUSTOMER);
  }

  @Test
  void getStripeCustomer_present_success() {
    Optional<StripeCustomer> result = ktdbAll.getKooptian(SOMEBODY_ELSE.id()).stripeCustomer();

    assertThat(result).hasValue(new StripeCustomer(TestEntities.STRIPE_CUSTOMER_ID));
  }

  @Test
  void insertStripeEvent_restrictedUser_success() {
    StripeEventExternal event =
        StripeEventExternalBuilder.builder()
            .id(TestIds.STRIPE_EVENT_UUID_A)
            .stripeEventType("evt_type")
            .stripeEventId("evt_id")
            .stripeWhenCreated(Optional.of(clock.ago(Duration.ofSeconds(13))))
            .stripeCustomerId(Optional.of(TestEntities.STRIPE_CUSTOMER_ID))
            .blob(Json.parseImmutable("{}").getAsImmutableJsonObject())
            .build();
    Instant now = getDbNow();
    Optional<StripeEventFromDb> before1 = ktdbAll.getStripeEvent(event.id());
    assertThat(before1).isEmpty();
    ImmutableList<StripeEventFromDb> before2 = ktdbAll.getStripeEventsFrom(now);
    assertThat(before2).isEmpty();
    ImmutableList<StripeEventFromDb> before3 = ktdbAll.getStripeEventsFrom(0);
    assertThat(before3).isEmpty();

    ktdbAllRestricted.insertStripeEvent(event);
    Optional<StripeEventFromDb> after1 = ktdbAll.getStripeEvent(event.id());
    ImmutableList<StripeEventFromDb> after2 = ktdbAll.getStripeEventsFrom(now);
    ImmutableList<StripeEventFromDb> after3 = ktdbAll.getStripeEventsFrom(0);

    assertThat(after1.map(StripeEventFromDb::toExternal)).hasValue(event);
    assertThat(after2.stream().map(StripeEventFromDb::toExternal)).containsExactly(event);
    assertThat(after3.stream().map(StripeEventFromDb::toExternal)).containsExactly(event);
  }

  @Test
  void updateStripeEvent_restrictedUser_throwsException() {
    StripeEventExternal event =
        StripeEventExternalBuilder.builder()
            .id(TestIds.STRIPE_EVENT_UUID_A)
            .stripeEventType("evt_type")
            .stripeEventId("evt_id")
            .stripeWhenCreated(Optional.of(clock.ago(Duration.ofSeconds(13))))
            .stripeCustomerId(Optional.of(TestEntities.STRIPE_CUSTOMER_ID))
            .blob(Json.parseImmutable("{}").getAsImmutableJsonObject())
            .build();
    Instant now = getDbNow();
    Optional<StripeEventFromDb> before1 = ktdbAll.getStripeEvent(event.id());
    assertThat(before1).isEmpty();
    ImmutableList<StripeEventFromDb> before2 = ktdbAll.getStripeEventsFrom(now);
    assertThat(before2).isEmpty();
    ImmutableList<StripeEventFromDb> before3 = ktdbAll.getStripeEventsFrom(0);
    assertThat(before3).isEmpty();
    ktdbAllRestricted.insertStripeEvent(event);
    StripeEventFromDb inserted = ktdbAll.getStripeEvent(event.id()).orElseThrow();

    try {
      ktdbAllRestricted.updateStripeEvent(inserted);
      fail("expected to be unable to update Stripe event as restricted user");
    } catch (Exception ignored) {
    }
  }

  @Test
  void updateStripeEvent_success() {
    StripeEventExternal event =
        StripeEventExternalBuilder.builder()
            .id(TestIds.STRIPE_EVENT_UUID_A)
            .stripeEventType("evt_type")
            .stripeEventId("evt_id")
            .stripeWhenCreated(Optional.of(clock.ago(Duration.ofSeconds(13))))
            .stripeCustomerId(Optional.of(TestEntities.STRIPE_CUSTOMER_ID))
            .blob(Json.parseImmutable("{}").getAsImmutableJsonObject())
            .build();
    Instant now = getDbNow();
    Optional<StripeEventFromDb> before1 = ktdbAll.getStripeEvent(event.id());
    assertThat(before1).isEmpty();
    ImmutableList<StripeEventFromDb> before2 = ktdbAll.getStripeEventsFrom(now);
    assertThat(before2).isEmpty();
    ImmutableList<StripeEventFromDb> before3 = ktdbAll.getStripeEventsFrom(0);
    assertThat(before3).isEmpty();
    ktdbAllRestricted.insertStripeEvent(event);
    Optional<StripeEventFromDb> added = ktdbAll.getStripeEvent(event.id());
    assertThat(added.map(StripeEventFromDb::etlStatus)).hasValue(StripeEtlStatus.NOTHING_DONE);

    try {
      ktdbAll.updateStripeEvent(
          StripeEventFromDbBuilder.builder(added.orElseThrow())
              .etlStatus(StripeEtlStatus.OK)
              .build());
    } catch (Exception ignored) {
    }

    Optional<StripeEventFromDb> after = ktdbAll.getStripeEvent(event.id());
    assertThat(after.map(StripeEventFromDb::etlStatus)).hasValue(StripeEtlStatus.OK);
  }

  @Test
  void getKooptianSubscriptions_noSubscriptions_success() {
    ImmutableMap<Kooptian, Optional<Kubscription>> result = ktdbAll.getKooptianSubscriptions();

    assertThat(result.values())
        .containsExactlyElementsIn(ImmutableList.of(Optional.empty(), Optional.empty()));
  }

  @Test
  void getCheckoutSessions_noSessions_success() {
    ImmutableMap<Kooptian, Optional<StripeSignUp>> result = ktdbAll.getStripeCheckoutSessions();

    assertThat(result.values())
        .containsExactlyElementsIn(ImmutableList.of(Optional.empty(), Optional.empty()));
  }

  @Test
  void getCheckoutSession_noSession_success() {
    Optional<StripeSignUp> result = k1db.getCheckoutSession();

    assertThat(result.isEmpty());
  }

  @Test
  void upsertCheckoutSession_success() {
    Optional<StripeSignUp> before = k1db.getCheckoutSession();
    assertThat(before.isEmpty());
    Instant now = clock.rightNow();
    StripeSignUp session =
        StripeSignUpBuilder.builder()
            .kooptian(SOMEBODY)
            .checkoutUrl("https://foobar.com/lulz")
            .stripeId(STRIPE_CHECKOUT_SESSION_ID)
            .whenCreated(now)
            .whenExpired(now.plus(Duration.ofDays(1)))
            .build();

    k1db.upsertCheckoutSession(session);
    Optional<StripeSignUp> result = k1db.getCheckoutSession();

    assertThat(result).hasValue(session);
  }

  @Test
  void getKooptianSubscription_noSession_success() {
    Optional<Kubscription> result = k1db.getSubscription();

    assertThat(result.isEmpty());
  }

  @Test
  void upsertKooptianSubscription_success() {
    Optional<Kubscription> before = k1db.getSubscription();
    assertThat(before.isEmpty());
    Instant now = clock.rightNow();
    Kubscription subscription =
        KubscriptionBuilder.builder()
            .kooptian(SOMEBODY)
            .tierPreferred(KubscriptionTier.STARTER)
            .whenCreated(now)
            .whenPaymentDue(now.plus(Duration.ofDays(30)))
            .build();

    k1db.upsertSubscription(subscription);
    Optional<Kubscription> result = k1db.getSubscription();

    assertThat(result).hasValue(subscription);
  }

  @Test
  void upgradeKooptianSubscription_success() {
    Optional<Kubscription> before = k1db.getSubscription();
    assertThat(before.isEmpty());
    Instant now = clock.rightNow();
    Kubscription subscription =
        KubscriptionBuilder.builder()
            .kooptian(SOMEBODY)
            .tierPreferred(KubscriptionTier.STARTER)
            .whenCreated(now)
            .whenPaymentDue(now.plus(Duration.ofDays(30)))
            .build();
    k1db.upsertSubscription(subscription);
    Optional<Kubscription> added = k1db.getSubscription();
    assertThat(added).hasValue(subscription);
    assertThat(subscription.tierActive()).isEmpty();
    k1db.activateSubscription(KubscriptionTier.STARTER, TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER);
    Optional<Kubscription> active = k1db.getSubscription();
    assertThat(active)
        .hasValue(
            KubscriptionBuilder.from(subscription)
                .with()
                .tierLastActivated(Optional.of(KubscriptionTier.STARTER))
                .tierActive(Optional.of(KubscriptionTier.STARTER))
                .lastStripeSubscriptionItemId(Optional.of(TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER))
                .build());

    k1db.activateSubscription(KubscriptionTier.PRO, TestIds.STRIPE_SUBSCRIPTION_ITEM_PRO);
    Optional<Kubscription> result = k1db.getSubscription();

    assertThat(result)
        .hasValue(
            KubscriptionBuilder.from(active.orElseThrow())
                .with()
                .tierLastActivated(Optional.of(KubscriptionTier.PRO))
                .tierActive(Optional.of(KubscriptionTier.PRO))
                .lastStripeSubscriptionItemId(Optional.of(TestIds.STRIPE_SUBSCRIPTION_ITEM_PRO))
                .build());
  }

  @Test
  void cancelKooptianSubscription_success() {
    Optional<Kubscription> before = k1db.getSubscription();
    assertThat(before.isEmpty());
    Instant now = clock.rightNow();
    Kubscription subscription =
        KubscriptionBuilder.builder()
            .kooptian(SOMEBODY)
            .tierPreferred(KubscriptionTier.STARTER)
            .whenCreated(now)
            .whenPaymentDue(now.plus(Duration.ofDays(30)))
            .build();
    k1db.upsertSubscription(subscription);
    Optional<Kubscription> added = k1db.getSubscription();
    assertThat(added).hasValue(subscription);
    assertThat(subscription.tierActive()).isEmpty();
    k1db.activateSubscription(KubscriptionTier.STARTER, TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER);
    Optional<Kubscription> active = k1db.getSubscription();
    assertThat(active)
        .hasValue(
            KubscriptionBuilder.from(subscription)
                .with()
                .tierLastActivated(Optional.of(KubscriptionTier.STARTER))
                .tierActive(Optional.of(KubscriptionTier.STARTER))
                .lastStripeSubscriptionItemId(Optional.of(TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER))
                .build());

    k1db.cancelSubscription(false);
    Optional<Kubscription> result = k1db.getSubscription();

    assertThat(result)
        .hasValue(KubscriptionBuilder.from(active.orElseThrow()).withTierActive(Optional.empty()));
  }

  @Test
  void activateKooptianSubscription_success() {
    Optional<Kubscription> before = k1db.getSubscription();
    assertThat(before.isEmpty());
    Instant now = clock.rightNow();
    Kubscription subscription =
        KubscriptionBuilder.builder()
            .kooptian(SOMEBODY)
            .tierPreferred(KubscriptionTier.STARTER)
            .whenCreated(now)
            .whenPaymentDue(now.plus(Duration.ofDays(30)))
            .build();
    k1db.upsertSubscription(subscription);
    Optional<Kubscription> added = k1db.getSubscription();
    assertThat(added).hasValue(subscription);
    assertThat(subscription.tierActive()).isEmpty();

    k1db.activateSubscription(KubscriptionTier.STARTER, TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER);
    Optional<Kubscription> result = k1db.getSubscription();

    assertThat(result)
        .hasValue(
            KubscriptionBuilder.from(subscription)
                .with()
                .tierLastActivated(Optional.of(KubscriptionTier.STARTER))
                .tierActive(Optional.of(KubscriptionTier.STARTER))
                .lastStripeSubscriptionItemId(Optional.of(TestIds.STRIPE_SUBSCRIPTION_ITEM_STARTER))
                .build());
  }

  @Test
  void getKubscriptionTier_success() {
    KtdbEntities.KubscriptionTierDef starter =
        ktdbAll.getKubscriptionTier(KubscriptionTier.STARTER);
    KtdbEntities.KubscriptionTierDef pro = ktdbAll.getKubscriptionTier(KubscriptionTier.PRO);

    assertThat(starter.id()).isEqualTo(KubscriptionTier.STARTER);
    assertThat(pro.id()).isEqualTo(KubscriptionTier.PRO);
  }

  @Test
  void upsertBlobUrl_success() {
    ImmutableList<BlobStorageUrls> before = ktdbAll.getBlobStorageUrls();
    assertThat(before.isEmpty());
    BlobStorageUrls insert =
        BlobStorageUrlsBuilder.builder()
            .entityId(UUID.randomUUID())
            .kooptian(SOMEBODY)
            .uploadUrl("foobar")
            .downloadUrl("barfoo")
            .fileName("logo.jpg")
            .whenCreated(clock.rightNow())
            .whenExpires(clock.rightNow().plus(Duration.ofDays(3)))
            .build();
    BlobStorageUrls update = BlobStorageUrlsBuilder.from(insert).withUploadUrl("lol");

    k1db.upsertBlobStorageUrls(insert);
    ImmutableList<BlobStorageUrls> inserted = ktdbAll.getBlobStorageUrls();
    k1db.upsertBlobStorageUrls(update);
    ImmutableList<BlobStorageUrls> updated = ktdbAll.getBlobStorageUrls();

    assertThat(inserted).containsExactly(insert);
    assertThat(updated).containsExactly(update);
  }

  @AfterEach
  void tearDown() {
    KtdbTestSupport.nukeTestTables(jdbi);
  }

  @Test
  public void setWaitlisted_true_success() {
    Kooptian before = ktdbAll.getKooptian(SOMEBODY.id());
    assertThat(before.waitlisted()).isFalse();

    k1db.setWaitlisted(SOMEBODY, true);

    Kooptian after = ktdbAll.getKooptian(SOMEBODY.id());
    Kooptian expected = KooptianBuilder.from(before).withWaitlisted(true);
    assertThat(after).isEqualTo(expected);
  }

  @Test
  public void setWaitlisted_false_success() {
    k1db.setWaitlisted(SOMEBODY, true);
    Kooptian before = ktdbAll.getKooptian(SOMEBODY.id());
    assertThat(before.waitlisted()).isTrue();

    k1db.setWaitlisted(SOMEBODY, false);

    Kooptian after = ktdbAll.getKooptian(SOMEBODY.id());
    Kooptian expected = KooptianBuilder.from(before).withWaitlisted(false);
    assertThat(after).isEqualTo(expected);
  }

  @Test
  public void countActiveImportKeys_doesNotCrash() {
    logger.atInfo().log("engaged kooptians: %s", ktdbAll.countActiveImportKeys());
  }

  @Test
  public void countEngagedKooptians_doesNotCrash() {
    logger.atInfo().log("engaged kooptians: %s", ktdbAll.countEngagedKooptians());
  }

  @Test
  public void getHostfullyBlobLatest_success() {
    assertThat(
            ktdbAll.getUnstartedImps().stream()
                .map(ImpSpecAndState::state)
                .map(ImpState::status)
                .collect(toImmutableSet()))
        .containsExactlyElementsIn(ImmutableSet.of(ImpStatus.NOT_YET_STARTED));
    final ImpState success =
        TestEntities.createInProgressImportState(IMPORT_REQUEST_ID_1)
            .withStatus(ImpSuccess.SUCCESS, ImpStatus.TERMINATED);
    k1db.updateImp(success);
    Optional<HostfullyImpBlob> expected = success.blobFromHostfully();

    Optional<HostfullyImpBlob> result = k1db.getHostfullyBlobLatest();

    assertThat(result).isEqualTo(expected);
  }
}
