package com.kooptick.jooptick.ktdb;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableListMultimap.toImmutableListMultimap;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.base.Strings;
import com.google.common.collect.*;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.*;
import com.kooptick.jooptick.entity.alert.Event;
import com.kooptick.jooptick.entity.email.InvoiceEmail;
import com.kooptick.jooptick.entity.email.InvoiceEmailId;
import com.kooptick.jooptick.entity.email.InvoiceEmailKooptianHistory;
import com.kooptick.jooptick.entity.email.KooptianEmailHistory;
import com.kooptick.jooptick.entity.hostfully.*;
import com.kooptick.jooptick.entity.imp.*;
import com.kooptick.jooptick.entity.pdf.InvoicePdf;
import com.kooptick.jooptick.entity.stripe.StripeCustomer;
import com.kooptick.jooptick.entity.stripe.StripeEventExternal;
import com.kooptick.jooptick.entity.stripe.StripeEventFromDb;
import com.kooptick.jooptick.entity.stripe.StripeSignUp;
import com.kooptick.jooptick.entity.subscription.Kubscription;
import com.kooptick.jooptick.entity.subscription.KubscriptionBuilder;
import com.kooptick.jooptick.entity.subscription.KubscriptionTier;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.ktdb.FromDb.RealtyHostfully;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.alert.entity.AlertKey;
import com.loopathena.scaffold.common.error.MichaelException;
import com.loopathena.scaffold.common.jdbi.TableAwareRow;
import com.loopathena.scaffold.common.json.ImmutableJsonElement;
import com.loopathena.scaffold.common.json.ImmutableJsonObject;
import com.loopathena.scaffold.common.json.Json;
import com.loopathena.scaffold.common.process.Shutdown;
import com.loopathena.scaffold.common.process.Startup;
import com.loopathena.scaffold.common.thread.Threads;
import com.loopathena.scaffold.common.time.WallClock;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Supplier;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.generic.GenericType;
import org.jdbi.v3.core.generic.GenericTypes;
import org.jdbi.v3.core.mapper.JoinRow;
import org.jdbi.v3.core.mapper.JoinRowMapper;
import org.jdbi.v3.core.mapper.RowMapperFactory;
import org.jdbi.v3.core.mapper.reflect.ConstructorMapper;
import org.jdbi.v3.core.result.RowView;
import org.jdbi.v3.core.statement.PreparedBatch;
import org.jdbi.v3.core.statement.Query;
import org.jdbi.v3.core.statement.StatementContext;

@Singleton
public final class Ktdb {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Jdbi jdbi;
  private final Gson gson;
  private final App app;
  private final Env env;
  private final WallClock clock;
  private final ConcurrentMap<Kooptian, ReentrantLock> lockByKooptian;
  private final HostfullyCredentialsManager hostfullyCredentials;

  @Inject
  Ktdb(
      Startup startup,
      Shutdown shutdown,
      Jdbi jdbi,
      Gson gson,
      App app,
      Env env,
      WallClock clock,
      HostfullyCredentialsManager hostfullyCredentials) {
    this.jdbi = jdbi;
    this.gson = gson;
    this.app = app;
    this.env = env;
    this.clock = clock;
    this.hostfullyCredentials = hostfullyCredentials;
    lockByKooptian = Maps.newConcurrentMap();
    jdbi.registerRowMapper(
        RowMapperFactory.of(
            StripeCustomer.class,
            (rs, ctx) -> new StripeCustomer(rs.getString("stripe_customer_id"))));
    jdbi.registerRowMapper(ConstructorMapper.factory(Kooptian.class));
    jdbi.registerRowMapper(ConstructorMapper.factory(Kubscription.class));
    jdbi.registerRowMapper(ConstructorMapper.factory(KtdbEntities.KubscriptionTierDef.class));
    jdbi.registerRowMapper(ConstructorMapper.factory(StripeSignUp.class));
    jdbi.registerRowMapper(ConstructorMapper.factory(BlobStorageUrls.class));
    jdbi.registerColumnMapper(
        ImmutableJsonObject.class,
        (rs, col, ctx) ->
            Json.parseImmutable(rs.getObject(col, String.class)).getAsImmutableJsonObject());
    if (app == App.FOOPTICK_HOOKED || app == App.JOOPTICK_IGNITE || app == App.JOOPTICK_IMP) {
      ExecutorService dbTest = Threads.newSingleDaemonExecutor("test-db-connection", shutdown);
      startup.addCeremony(
          "ktdb cxn test",
          () -> {
            Future<?> future = dbTest.submit(() -> this.getStripeEventsFrom(clock.rightNow()));
            try {
              future.get(5, TimeUnit.SECONDS);
              logger.atInfo().log("ktdb connectivity established");
            } catch (InterruptedException | ExecutionException | TimeoutException e) {
              logger.atSevere().withCause(e).log("no ktdb connectivity after 5s!");
              throw new RuntimeException(e);
            }
          });
    }
  }

  private static void checkFresh(boolean condition, String fmt, Object... args) {
    if (!condition) {
      throw new StateOutOfDateException(fmt.formatted(args));
    }
  }

  private static HostfullyBookingNormalized normalizedBooking(FromDb.BookingHostfully booking) {
    return new HostfullyLeadAndOrder(booking.lead(), booking.order()).normalized();
  }

  private boolean isBookingChanged(
      FromDb.BookingHostfully previous,
      FromDb.BookingHostfully updateWithOrWithoutOrder,
      Optional<JsonElement> feesQueriedFromDb) {
    FromDb.BookingHostfully current;
    if (previous.order().isPresent() && updateWithOrWithoutOrder.order().isEmpty()) {
      // This happens because Hostfully doesn't return orders for cancelled bookings when you make a
      // call to api.hostfully.com/v2/orders?propertyUid=<propertyUid>. Kooptians will have to edit
      // cancellations manually for now anyway, so it's probably ok for the time being not to
      // refresh each order booking by booking, which would eat up all the API rate limit.
      current =
          new FromDb.BookingHostfully(
              updateWithOrWithoutOrder.booking(),
              updateWithOrWithoutOrder.lead(),
              previous.order());
    } else {
      current = updateWithOrWithoutOrder;
    }
    HostfullyBookingNormalized normalizedPrevious = normalizedBooking(previous);
    HostfullyBookingNormalized normalizedUpdated = normalizedBooking(current);
    boolean isChanged = !normalizedPrevious.equals(normalizedUpdated);
    if (!isChanged && !previous.order().equals(current.order())) {
      logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log(
          "change in booking's order blob had no impact on booking, so will not update booking; had"
              + " %s, now %s",
          previous.order().map(HostfullyOrder::blob), current.order().map(HostfullyOrder::blob));
    }
    // For reasons that I have not yet identified...... we got into a state where the order blob
    // did not match up with the named_fees field in the booking table. Check not just the new
    // normalized fees against existing normalized but also existing normalized against in-DB.
    JsonElement feesSupposedlyInDb = gson.toJsonTree(normalizedPrevious.fees());
    JsonElement feesUpdated = gson.toJsonTree(normalizedUpdated.fees());
    boolean feesChanged =
        feesQueriedFromDb
            .map(fees -> !fees.equals(feesSupposedlyInDb) || !fees.equals(feesUpdated))
            .orElse(
                !normalizedPrevious.fees().stream()
                    .map(f -> Math.abs(f.cents()))
                    .reduce(0, Integer::sum)
                    .equals(0));
    boolean revenueChanged =
        !previous.booking().revenueCents().equals(normalizedPrevious.guestPaymentCentsImaginary());
    return isChanged || revenueChanged || feesChanged;
  }

  public Pruner pruner() {
    return (PrunerImpl) () -> this.jdbi;
  }

  public void updateEmails(ImmutableCollection<InvoiceEmail.Update> updates) {
    updates.stream().distinct().forEach(u -> of(u.from().kooptian()).updateEmailState(u));
  }

  public DbOfKooptian of(Kooptian kooptian) {
    return new DbOfKooptian(kooptian);
  }

  @SuppressWarnings("unused")
  public UseWriteLock useWriteLock(Kooptian kooptian) {
    DbOfKooptian kk = of(kooptian);
    return command -> kk.useLock(() -> command.accept(kk));
  }

  public WithWriteLock withWriteLock(Kooptian kooptian) {
    DbOfKooptian kk = of(kooptian);
    return new WithWriteLock() {
      @Override
      public <T> T run(Function<DbOfKooptian, T> command) {
        return command.apply(kk);
      }
    };
  }

  public boolean isImpInProgress(ImpSpec request) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);
    Optional<ImpState> impState =
        this.of(request.kooptian())
            .getImpStateHostfully(request.credentialsHostfully().orElseThrow());
    return impState
        .map(ImpState::status)
        .orElse(ImpStatus.NOT_YET_STARTED)
        .equals(ImpStatus.IN_PROGRESS);
  }

  public ImmutableList<ImpAttempt> getImpAttempts() {
    return jdbi.withHandle(h -> h.inTransaction(t -> getImpAttempts(t, Optional.empty())));
  }

  private ImmutableList<ImpAttempt> getImpAttempts(Handle h, Optional<ImpAttempt.RequestId> id) {
    ImmutableMap<UUID, Kooptian> kooptians =
        getKooptians(h).stream().collect(toImmutableMap(Kooptian::id, k -> k));
    String sql =
            """
            SELECT r.id, r.when_requested, r.when_acknowledged, r.when_terminated, r.vendor_key,
              r.rejection_remark, r.did_succeed, r.kooptian_id, r.deadline, r.requested_by_ignite,
              r.needs_resurrection, irh.when_acknowledged_cumulative,
              ir.created_ts as target_created_ts, ir.id as target_id, ir.most_recent_attempt_ts
            FROM import_refresh_request r
            INNER JOIN kooptian k on r.kooptian_id = k.id
            INNER JOIN import_request ir on (
              r.kooptian_id = ir.kooptian_id
              and r.vendor = ir.vendor
              and r.vendor_key = ir.vendor_key
            )
            LEFT JOIN import_refresh_history irh on (
              ir.kooptian_id = irh.kooptian_id
              and ir.vendor = irh.vendor
              and ir.vendor_key = irh.vendor_key
            )
            """
            .concat(
                id.isPresent()
                    ?
                    """
                      WHERE r.id = :id
                    """
                    : (
                    """
                      WHERE r.vendor = 'hostfully'
                    """));
    Query query = h.createQuery(sql);
    return (id.isPresent() ? query.bind("id", id.get().value()) : query)
        .map(
            r -> {
              Kooptian kooptian = kooptians.get(r.getColumn("kooptian_id", UUID.class));
              HostfullyCredentials credentials =
                  hostfullyCredentials.create(r.getColumn("vendor_key", String.class));
              return new ImpAttempt(
                  new ImpAttempt.Request(
                      new ImpAttempt.RequestId(r.getColumn("id", UUID.class)),
                      kooptian,
                      Vendor.HOSTFULLY,
                      Optional.of(credentials),
                      r.getColumn("requested_by_ignite", Boolean.class)
                          ? ImpAttempt.Origin.IGNITE
                          : ImpAttempt.Origin.KOOPTIAN),
                  new ImpAttempt.State(
                      r.getColumn("when_requested", Instant.class),
                      Optional.ofNullable(r.getColumn("when_acknowledged", Instant.class)),
                      Optional.ofNullable(r.getColumn("deadline", Instant.class)),
                      Optional.ofNullable(r.getColumn("when_terminated", Instant.class)),
                      r.getColumn("did_succeed", Boolean.class),
                      Optional.ofNullable(r.getColumn("rejection_remark", String.class)),
                      r.getColumn("needs_resurrection", Boolean.class)),
                  new ImpSpec(
                      new ImpSpecId(r.getColumn("target_id", UUID.class)),
                      r.getColumn("target_created_ts", Instant.class),
                      kooptian,
                      Vendor.HOSTFULLY,
                      Optional.of(credentials)),
                  r.getColumn("most_recent_attempt_ts", Instant.class) == null,
                  Arrays.stream(
                          r.getColumn(
                                  "when_acknowledged_cumulative",
                                  new GenericType<Optional<Long[]>>() {})
                              .orElse(new Long[] {}))
                      .map(Instant::ofEpochMilli)
                      .collect(toImmutableList()));
            })
        .collect(toImmutableList());
  }

  private ImmutableList<Kooptian> getKooptians(Handle h) {
    return h.createQuery(
            """
SELECT *,
  test__username_of_kooptian_whose_vendor_data_to_clone AS username_of_clonee
  FROM kooptian
""")
        .mapTo(Kooptian.class)
        .collect(toImmutableList());
  }

  /** From oldest to most recent (ascending timestamp order). */
  public ImmutableListMultimap<KooptianOrNot, Event> getUnreportedAlerts() {
    record WhoWhat(Optional<Kooptian> kooptian, Event event) {}
    return jdbi.withHandle(
            h -> {
              h.registerRowMapper(Event.class, ConstructorMapper.of(Event.class, "event_"));
              h.registerRowMapper(
                  Kooptian.class, ConstructorMapper.of(Kooptian.class, "kooptian_"));
              h.registerRowMapper(JoinRowMapper.forTypes(Kooptian.class, Event.class));
              h.registerColumnMapper(
                  ImmutableJsonElement.class,
                  (r, columnNumber, ctx) -> {
                    Object object = r.getObject(columnNumber);
                    gson.fromJson(object.toString(), JsonObject.class);
                    return Json.parseImmutable(object.toString());
                  });
              return h
                  .createQuery(
                      """
SELECT
  event.id as event_id,
  event.topic as event_topic,
  event.detail as event_detail,
  event.severity as event_severity,
  event.when_observed as event_when_observed,
  event.when_persisted as event_when_persisted,
  event.when_reported as event_when_reported,
  event.service as event_service,
  event.worth_mentioning_even_if_benign as event_worth_mentioning_even_if_benign,
  kooptian.id as kooptian_id,
  kooptian.username as kooptian_username,
  kooptian.role as kooptian_role,
  kooptian.test__username_of_kooptian_whose_vendor_data_to_clone AS kooptian_username_of_clonee,
  kooptian.enabled as kooptian_enabled,
  kooptian.stripe_customer_id as kooptian_stripe_customer_id,
  kooptian.waitlisted as kooptian_waitlisted
FROM event
LEFT JOIN kooptian ON event.kooptian_id = kooptian.id
WHERE (severity >= 2 OR worth_mentioning_even_if_benign) AND when_reported IS NULL
ORDER BY when_observed
""")
                  .mapTo(JoinRow.class)
                  .stream()
                  .map(
                      r -> {
                        Kooptian k = r.get(Kooptian.class);
                        Event e = r.get(Event.class);
                        return new WhoWhat(k.id() == null ? Optional.empty() : Optional.of(k), e);
                      });
            })
        .collect(
            toImmutableListMultimap(
                k -> k.kooptian.isPresent() ? k.kooptian.get() : Nobody.NOBODY, WhoWhat::event));
  }

  /** Returns all emails requested that have either not yet been worked on or have not completed. */
  public ImmutableList<InvoiceEmailKooptianHistory> getEmailsUnterminated() {
    return jdbi.withHandle(
        h ->
            h.createQuery(
                    """
SELECT e.id,
  c.email as recipient,
  c.first_name as recipient_first_name,
  when_requested,
  when_acked,
  when_succeeded,
  when_failed,
  error_remark,
  rejection_remark,
  batch_id,
  pdf_spec::text,
  i.name,
  k.*,
  k.test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee,
  rrh.cumulative_acks
FROM invoice_email e
INNER JOIN invoice i on e.invoice_id = i.id
INNER JOIN client c on i.client_id = c.id
INNER JOIN kooptian k on c.kooptian_id = k.id
-- this left join should not increase the number of rows returned.
-- the database should ensure that there is only one req_rep_history row with is_invoice_email=true.
LEFT JOIN req_rep_history rrh on (rrh.is_invoice_email = true AND rrh.kooptian_id = k.id)
WHERE when_acked IS NULL OR (
  when_failed IS NULL AND when_succeeded IS NULL
)
""")
                .map(this::rowToInvoiceEmail)
                .collect(toImmutableList()));
  }

  private InvoiceEmailKooptianHistory rowToInvoiceEmail(ResultSet rs, StatementContext ctx) {
    TableAwareRow tar = new TableAwareRow(rs, ctx);
    Kooptian kooptian =
        new Kooptian(
            tar.table("kooptian").getColumn("id", UUID.class),
            tar.table("kooptian").getColumn("username", String.class),
            tar.table("kooptian").getColumn("role", String.class),
            Optional.ofNullable(
                tar.table("kooptian").getColumn("username_of_clonee", String.class)),
            tar.table("kooptian").getColumn("enabled", Boolean.class),
            Optional.ofNullable(tar.table("kooptian").getColumn("stripe_customer_id", String.class))
                .map(StripeCustomer::new),
            tar.table("kooptian").getColumn("waitlisted", Boolean.class));
    return new InvoiceEmailKooptianHistory(
        new InvoiceEmail(
            new InvoiceEmailId(tar.getColumn("id", UUID.class).value()),
            tar.getColumn("name", String.class).value(),
            tar.getColumn("recipient", String.class).value(),
            Strings.nullToEmpty(tar.getColumn("recipient_first_name", String.class).value()),
            tar.getColumn("when_requested", Instant.class).value(),
            Optional.ofNullable(tar.getColumn("when_acked", Instant.class).value()),
            Optional.ofNullable(tar.getColumn("when_succeeded", Instant.class).value()),
            Optional.ofNullable(tar.getColumn("when_failed", Instant.class).value()),
            Optional.ofNullable(tar.getColumn("error_remark", String.class).value()),
            Optional.ofNullable(tar.getColumn("rejection_remark", String.class).value()),
            kooptian,
            gson.fromJson(tar.getColumn("pdf_spec", String.class).value(), InvoicePdf.class),
            env,
            InvoiceEmail.DirectConstructionJustification.STRAIGHT_FROM_DB),
        new KooptianEmailHistory(
            kooptian,
            Arrays.stream(
                    tar.getColumn("cumulative_acks", new GenericType<Optional<Long[]>>() {})
                        .value()
                        .orElse(new Long[] {}))
                .map(Instant::ofEpochMilli)
                .collect(toImmutableList())));
  }

  public Optional<ImpAttempt> getImpAttempt(ImpAttempt.Request request) {
    return getImpAttempt(request.requestId());
  }

  public Optional<ImpAttempt> getImpAttempt(ImpAttempt.RequestId id) {
    return jdbi.withHandle(h -> h.inTransaction(t -> getImpAttempts(t, Optional.of(id)))).stream()
        .findAny();
  }

  public ImpAttempt.History getImpAttemptHistory(Kooptian kooptian, Vendor vendor) {
    return jdbi.withHandle(
        h ->
            h.createQuery(
                    """
                    SELECT irh.when_acknowledged_cumulative
                    FROM import_refresh_history irh
                    WHERE irh.vendor = :vendor AND irh.kooptian_id = :kooptian_id
                    """)
                .bind("vendor", vendor.name().toLowerCase())
                .bind("kooptian_id", kooptian.id())
                .map(
                    r ->
                        new ImpAttempt.History(
                            Arrays.stream(
                                    r.getColumn(
                                            "when_acknowledged_cumulative",
                                            new GenericType<Optional<Long[]>>() {})
                                        .orElse(new Long[] {}))
                                .map(Instant::ofEpochMilli)
                                .collect(toImmutableList())))
                .findFirst()
                .orElse(new ImpAttempt.History(ImmutableList.of())));
  }

  public ImmutableList<ImpSpecAndState> getImpsTerminatedBefore(Instant time) {
    return jdbi
        .withHandle(
            h ->
                h
                    .createQuery(
                        """
SELECT
  kooptian_id,
  kooptian.*,
  kooptian.test__username_of_kooptian_whose_vendor_data_to_clone
    as username_of_clonee,
  import_request.id as request_id,
  import_request.created_ts as created,
  import_request.vendor,
  import_request.vendor_key,
  import_request.ever_succeeded,
  import_request.version,
  import_request.most_recent_succeeded,
  import_request.most_recent_terminated,
  import_request.most_recent_attempt_ts as last_import_attempt_ts,
  import_request.past_failures::text,
  null as hostfully_blob,
  vendor_import_state.most_recent_attempt_ts as last_fetch_attempt_ts,
  GREATEST(import_request.most_recent_update_ts, vendor_import_state.version_ts)
    as last_update_ts
FROM import_request
INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
LEFT JOIN vendor_import_state ON (
  import_request.vendor = vendor_import_state.vendor
  AND import_request.vendor_key = vendor_import_state.vendor_key
)
WHERE import_request.vendor = 'hostfully'
  AND import_request.most_recent_terminated = TRUE
  AND import_request.most_recent_attempt_ts < :time
  AND kooptian.test = FALSE
ORDER BY import_request.created_ts DESC
""")
                    .bind("time", time)
                    .map(this::toImpStateRow)
                    .stream()
                    .collect(toImmutableList()))
        .stream()
        .map(
            row ->
                new ImpSpecAndState(
                    new ImpSpec(
                        new ImpSpecId(row.requestId),
                        row.created,
                        row.kooptian,
                        Vendor.HOSTFULLY,
                        Optional.of(hostfullyCredentials.create(row.credentials().uuidOrApiKey()))),
                    row.state.withRerunReadiness(),
                    row.succeededEver))
        .collect(toImmutableList());
  }

  private ImpStateRow toImpStateRow(RowView row) {
    String role = row.getColumn("role", String.class);
    String username = row.getColumn("username", String.class);
    Optional<String> usernameOfClonee =
        Optional.ofNullable(row.getColumn("username_of_clonee", String.class));
    boolean kooptianEnabled = row.getColumn("enabled", Boolean.class);
    UUID kooptianId = row.getColumn("kooptian_id", UUID.class);
    Optional<String> stripeCustomerId =
        Optional.ofNullable(row.getColumn("stripe_customer_id", String.class));
    boolean waitlisted = row.getColumn("waitlisted", Boolean.class);
    Kooptian kooptian =
        new Kooptian(
            kooptianId,
            username,
            role,
            usernameOfClonee,
            kooptianEnabled,
            stripeCustomerId.map(StripeCustomer::new),
            waitlisted);
    UUID requestId = row.getColumn("request_id", UUID.class);
    Instant created = row.getColumn("created", Instant.class);
    HostfullyCredentials credentials =
        hostfullyCredentials.create(row.getColumn("vendor_key", String.class));
    boolean everSucceeded =
        Optional.ofNullable(row.getColumn("ever_succeeded", Boolean.class)).orElse(false);
    Long version = row.getColumn("version", Long.class);
    Optional<Instant> lastFetchAttempted =
        Optional.ofNullable(row.getColumn("last_fetch_attempt_ts", Instant.class));
    Optional<Instant> lastImpAttempted =
        Optional.ofNullable(row.getColumn("last_import_attempt_ts", Instant.class));
    boolean lastImpSucceeded = row.getColumn("most_recent_succeeded", Boolean.class);
    boolean lastImpTerminated = row.getColumn("most_recent_terminated", Boolean.class);
    Instant lastUpdate = row.getColumn("last_update_ts", Instant.class);
    ImpStatus status =
        lastImpAttempted.isEmpty()
            ? ImpStatus.NOT_YET_STARTED
            : lastImpTerminated ? ImpStatus.TERMINATED : ImpStatus.IN_PROGRESS;
    ImpHistory history =
        gson.fromJson(row.getColumn("past_failures", String.class), ImpHistory.class);
    Optional<HostfullyImpBlob> blobFromHostfully =
        Optional.ofNullable(row.getColumn("hostfully_blob", String.class))
            .map(s -> gson.fromJson(s, HostfullyImpBlob.class));
    return new ImpStateRow(
        kooptian,
        requestId,
        created,
        credentials,
        new ImpState(
            new ImpSpecId(requestId),
            version,
            Vendor.HOSTFULLY,
            credentials.uuidOrApiKey(),
            status,
            history,
            lastImpSucceeded ? ImpSuccess.SUCCESS : ImpSuccess.NON_SUCCESS,
            blobFromHostfully,
            lastFetchAttempted,
            lastImpAttempted,
            lastUpdate),
        everSucceeded);
  }

  public ImmutableList<ImpSpecAndState> getUnderwayImps() {
    return jdbi.withHandle(this::getUnderwayImps);
  }

  private ImmutableList<ImpSpecAndState> getUnderwayImps(Handle h) {
    return h
        .createQuery(
            """
            SELECT
              kooptian_id,
              kooptian.*,
              kooptian.test__username_of_kooptian_whose_vendor_data_to_clone
                as username_of_clonee,
              import_request.id as request_id,
              import_request.created_ts as created,
              import_request.vendor,
              import_request.vendor_key,
              import_request.ever_succeeded,
              import_request.version,
              import_request.most_recent_succeeded,
              import_request.most_recent_terminated,
              import_request.most_recent_attempt_ts as last_import_attempt_ts,
              import_request.past_failures::text,
              vendor_import_state.blob::text as hostfully_blob,
              vendor_import_state.most_recent_attempt_ts as last_fetch_attempt_ts,
              GREATEST(import_request.most_recent_update_ts, vendor_import_state.version_ts)
                as last_update_ts
            FROM import_request
            INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
            LEFT JOIN vendor_import_state ON (
              import_request.vendor = vendor_import_state.vendor
              AND import_request.vendor_key = vendor_import_state.vendor_key
            )
            WHERE import_request.vendor = 'hostfully' AND (
              import_request.most_recent_attempt_ts IS NOT NULL
              AND import_request.most_recent_terminated = FALSE
            )
            ORDER BY import_request.created_ts DESC
            """)
        .map(this::toImpStateRow)
        .stream()
        .map(
            row ->
                new ImpSpecAndState(
                    new ImpSpec(
                        new ImpSpecId(row.requestId),
                        row.created,
                        row.kooptian,
                        Vendor.HOSTFULLY,
                        Optional.of(hostfullyCredentials.create(row.credentials().uuidOrApiKey()))),
                    row.state,
                    row.succeededEver))
        .collect(toImmutableList());
  }

  public ImmutableList<ImpSpecAndState> getUnstartedImps() {
    return jdbi
        .withHandle(
            h ->
                h
                    .createQuery(
                        """
SELECT
  kooptian_id,
  kooptian.*,
  kooptian.test__username_of_kooptian_whose_vendor_data_to_clone
    as username_of_clonee,
  import_request.id as request_id,
  import_request.created_ts as created,
  import_request.vendor,
  import_request.vendor_key,
  import_request.ever_succeeded,
  import_request.version,
  import_request.most_recent_succeeded,
  import_request.most_recent_terminated,
  import_request.most_recent_attempt_ts as last_import_attempt_ts,
  import_request.past_failures::text,
  vendor_import_state.blob::text as hostfully_blob,
  vendor_import_state.most_recent_attempt_ts as last_fetch_attempt_ts,
  GREATEST(import_request.most_recent_update_ts, vendor_import_state.version_ts)
    as last_update_ts
FROM import_request
INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
LEFT JOIN vendor_import_state ON (
  import_request.vendor = vendor_import_state.vendor
  AND import_request.vendor_key = vendor_import_state.vendor_key
)
WHERE import_request.vendor = 'hostfully' AND (
  import_request.most_recent_attempt_ts IS NULL
)
ORDER BY import_request.created_ts DESC
""")
                    .map(this::toImpStateRow)
                    .stream()
                    .collect(toImmutableList()))
        .stream()
        .map(
            row ->
                new ImpSpecAndState(
                    new ImpSpec(
                        new ImpSpecId(row.requestId),
                        row.created,
                        row.kooptian,
                        Vendor.HOSTFULLY,
                        Optional.of(hostfullyCredentials.create(row.credentials().uuidOrApiKey()))),
                    row.state,
                    row.succeededEver))
        .collect(toImmutableList());
  }

  private Boolean didVendorStateChange(ImpState state, Optional<ImpState> oldState) {
    return oldState
        .map(
            s ->
                !s.blobFromHostfully().equals(state.blobFromHostfully())
                    || s.status() != state.status())
        .orElse(true);
  }

  public ImmutableSet<TimeZoneLatLng> getTimeZones() {
    logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log("querying for all time zones");
    return jdbi.withHandle(
        h ->
            h.createQuery("SELECT time_zone_id, latitude, longitude FROM time_zone;")
                .map(
                    r ->
                        new TimeZoneLatLng(
                            ZoneId.of(r.getColumn("time_zone_id", String.class)),
                            r.getColumn("latitude", Double.class),
                            r.getColumn("longitude", Double.class)))
                .collect(toImmutableSet()));
  }

  public Optional<ZoneId> getTimeZoneId(double lat, double lng) {
    logger.atInfo().atMostEvery(1, TimeUnit.HOURS).log(
        "querying for a time zone id at %s, %s", lat, lng);
    return jdbi.withHandle(
            h ->
                h
                    .createQuery(
                        "SELECT time_zone_id FROM time_zone "
                            + "WHERE ABS(latitude - :lat) < 0.0000001 "
                            + "AND ABS(longitude - :lng) < 0.0000001")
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

  public Kooptian getKooptian(UUID uuid) {
    return jdbi.withHandle(
        h ->
            h
                .createQuery(
                    """
                    SELECT *,
                      test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee
                      FROM kooptian WHERE id = :id
                    """)
                .bind("id", uuid)
                .mapTo(Kooptian.class)
                .stream()
                .findFirst()
                .orElseThrow(
                    () ->
                        new IllegalArgumentException(
                            "no Kooptian exists with id %s".formatted(uuid))));
  }

  public Optional<Kooptian> findKooptian(String username) {
    return jdbi.withHandle(
        h ->
            h
                .createQuery(
                    """
SELECT *,
  test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee
  FROM kooptian WHERE username = :username
""")
                .bind("username", username)
                .mapTo(Kooptian.class)
                .stream()
                .findFirst());
  }

  public Optional<Kooptian> findKooptianByStripeCustomerId(StripeCustomer customer) {
    return jdbi.withHandle(
        h ->
            h
                .createQuery(
                    """
                    SELECT *,
                      test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee
                      FROM kooptian WHERE stripe_customer_id = :stripeCustomerId
                    """)
                .bind("stripeCustomerId", customer.id())
                .mapTo(Kooptian.class)
                .stream()
                .findFirst());
  }

  public WithAdmin admin() {
    checkState(
        app == App.CLI_TOOL || env == Env.TEST,
        "cannot run admin ktdb commands except from the command-line");
    return new WithAdmin();
  }

  public Optional<ImpState> getFullImpState(ImpSpec request) {
    return jdbi.withHandle(h -> getImpState(h, request.id())).map(ImpStateRow::state);
  }

  public Optional<ImpStateLite> getImpStateLite(ImpSpec request) {
    return jdbi.withHandle(h -> getImpStateLite(h, request.id()))
        .map(ImpStateRow::state)
        .map(ImpStateLite::from);
  }

  private Optional<ImpStateRow> getImpStateLite(Handle h, ImpSpecId requestId) {
    return h.createQuery(
            """

SELECT
  kooptian_id,
  kooptian.*,
  kooptian.test__username_of_kooptian_whose_vendor_data_to_clone
    as username_of_clonee,
  import_request.id as request_id,
  import_request.created_ts as created,
  import_request.vendor,
  import_request.vendor_key,
  import_request.ever_succeeded,
  import_request.version,
  import_request.most_recent_succeeded,
  import_request.most_recent_terminated,
  import_request.most_recent_attempt_ts as last_import_attempt_ts,
  '{"failures": []}'::jsonb as past_failures,
  null as hostfully_blob,
  vendor_import_state.most_recent_attempt_ts as last_fetch_attempt_ts,
  GREATEST(import_request.most_recent_update_ts, vendor_import_state.version_ts)
            as last_update_ts
FROM import_request
INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
LEFT JOIN vendor_import_state ON (
  import_request.vendor = vendor_import_state.vendor
  AND import_request.vendor_key = vendor_import_state.vendor_key
)
WHERE import_request.id = :import_request_id
""")
        .bind("import_request_id", requestId.value())
        .map(this::toImpStateRow)
        .findOne();
  }

  private Optional<ImpStateRow> getImpState(Handle h, ImpSpecId requestId) {
    return h.createQuery(
            """

SELECT
  kooptian_id,
  kooptian.*,
  kooptian.test__username_of_kooptian_whose_vendor_data_to_clone
    as username_of_clonee,
  import_request.id as request_id,
  import_request.created_ts as created,
  import_request.vendor,
  import_request.vendor_key,
  import_request.ever_succeeded,
  import_request.version,
  import_request.most_recent_succeeded,
  import_request.most_recent_terminated,
  import_request.most_recent_attempt_ts as last_import_attempt_ts,
  import_request.past_failures::text,
  vendor_import_state.blob::text as hostfully_blob,
  vendor_import_state.most_recent_attempt_ts as last_fetch_attempt_ts,
  GREATEST(import_request.most_recent_update_ts, vendor_import_state.version_ts)
            as last_update_ts
FROM import_request
INNER JOIN kooptian on import_request.kooptian_id = kooptian.id
LEFT JOIN vendor_import_state ON (
  import_request.vendor = vendor_import_state.vendor
  AND import_request.vendor_key = vendor_import_state.vendor_key
)
WHERE import_request.id = :import_request_id
""")
        .bind("import_request_id", requestId.value())
        .map(this::toImpStateRow)
        .findOne();
  }

  public Optional<StripeEventFromDb> getStripeEvent(UUID uuid) {
    return jdbi.withExtension(KtDao.class, (dao) -> dao.getStripeEvent(uuid));
  }

  public ImmutableList<StripeEventFromDb> getStripeEventsFrom(Instant begin) {
    return jdbi.withExtension(
        KtDao.class, (dao) -> ImmutableList.copyOf(dao.listStripeEvents(begin)));
  }

  public ImmutableList<StripeEventFromDb> getStripeEventsFrom(long begin) {
    return jdbi.withExtension(
        KtDao.class, (dao) -> ImmutableList.copyOf(dao.listStripeEvents(begin)));
  }

  public void insertStripeEvent(StripeEventExternal event) {
    logger.atInfo().log("storing Stripe event: %s", event);
    jdbi.useHandle(
        h ->
            h.createUpdate(
                    """
INSERT INTO webhook_stripe (
id, stripe_event_type, stripe_event_id, stripe_when_created, blob, stripe_customer_id
) VALUES (
:id, :stripeEventType, :stripeEventId, :stripeWhenCreated, :blob::jsonb, :stripeCustomerId
)
""")
                .bindMethods(event)
                .setQueryTimeout(3)
                .execute());
    logger.atInfo().log("stored Stripe event: %s", event);
  }

  public void updateStripeEvent(StripeEventFromDb event) {
    logger.atInfo().log("updating Stripe event: %s", event);
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t -> {
                  Integer count =
                      t.createQuery(
                              """
SELECT COUNT(*) FROM webhook_stripe WHERE id = :id
""")
                          .bind("id", event.id())
                          .mapTo(Integer.class)
                          .findOne()
                          .orElseThrow();
                  if (count == 0) {
                    throw new RuntimeException(
                        "no Stripe event exists in db with id %s".formatted(event.id()));
                  }
                  t.createUpdate(
                          """
INSERT INTO webhook_stripe (
  id, stripe_event_type, stripe_event_id, stripe_when_created, blob, stripe_customer_id,
  etl_status, etl_comment
) VALUES (
  :id, :stripeEventType, :stripeEventId, :stripeWhenCreated, :blob::jsonb, :stripeCustomerId,
  :etlStatus, :etlComment
) ON CONFLICT (id) DO UPDATE SET etl_status = :etlStatus, etl_comment = :etlComment
""")
                      .bindMethods(event)
                      .execute();
                }));
  }

  public ImmutableMap<Kooptian, Optional<StripeSignUp>> getStripeCheckoutSessions() {
    return jdbi.withHandle(
        z ->
            z.inTransaction(
                h -> {
                  ImmutableMap<Kooptian, StripeSignUp> sessionByKooptian =
                      h
                          .createQuery(
                              """
SELECT *, test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee FROM kooptian
INNER JOIN stripe_checkout_session
ON kooptian.id = stripe_checkout_session.kooptian_id
""")
                          .mapTo(StripeSignUp.class)
                          .stream()
                          .collect(toImmutableMap(StripeSignUp::kooptian, s -> s));
                  return getKooptians(h).stream()
                      .collect(
                          toImmutableMap(
                              k -> k, k -> Optional.ofNullable(sessionByKooptian.get(k))));
                }));
  }

  public ImmutableList<BlobStorageUrls> getBlobStorageUrls() {
    return jdbi.withExtension(
        KtDao.class, (dao) -> ImmutableList.copyOf(dao.listBlobStorageUrls()));
  }

  public ImmutableMap<Kooptian, Optional<Kubscription>> getKooptianSubscriptions() {
    return jdbi.withHandle(
        h -> {
          ImmutableMap<Kooptian, Kubscription> subscriptionByKooptian =
              h
                  .createQuery(
                      """
SELECT *, test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee FROM kooptian
INNER JOIN kooptian_subscription
ON kooptian.id = kooptian_subscription.kooptian_id
""")
                  .mapTo(Kubscription.class)
                  .stream()
                  .collect(toImmutableMap(Kubscription::kooptian, ks -> ks));
          return getKooptians(h).stream()
              .collect(
                  toImmutableMap(k -> k, k -> Optional.ofNullable(subscriptionByKooptian.get(k))));
        });
  }

  public ImmutableList<Kooptian> getKooptiansEnabled() {
    return getKooptians().stream().filter(Kooptian::enabled).collect(toImmutableList());
  }

  /** Returns all Kooptians, be they active or inactive. */
  public ImmutableList<Kooptian> getKooptians() {
    return jdbi.withHandle(this::getKooptians);
  }

  /** Return the event with the given id. */
  public Event getSystemEvent(UUID eventId) {
    return jdbi.withHandle(
        h ->
            h.registerRowMapper(Event.class, ConstructorMapper.of(Event.class, ""))
                .createQuery(
                    """
                    SELECT id,
                           topic,
                           detail::text as detail,
                           severity,
                           when_observed,
                           when_persisted,
                           when_reported,
                           service,
                           worth_mentioning_even_if_benign
                    FROM event
                    WHERE id = :event_id
                    """)
                .bind("event_id", eventId)
                .mapTo(Event.class)
                .one());
  }

  public void upsertEvent(Event event) {
    jdbi.useHandle(
        h ->
            h.createUpdate(
                    """
INSERT INTO event (
id, topic, detail, severity, when_observed, when_reported, service, worth_mentioning_even_if_benign
) VALUES (
:id,
:topic,
:detail::jsonb,
:severity,
:when_observed,
:when_reported,
:service,
:worthMentioningEvenIfBenign
) ON CONFLICT (id) DO UPDATE SET when_reported = :when_reported;
""")
                .bindPojo(event)
                .execute());
  }

  public KtdbEntities.KubscriptionTierDef getKubscriptionTier(KubscriptionTier tier) {
    return jdbi.withHandle(
        h ->
            h.createQuery(
                    """
SELECT * FROM kubscription_tier
WHERE id = :id
""")
                .bind("id", tier.name())
                .mapTo(KtdbEntities.KubscriptionTierDef.class)
                .findOne()
                .orElseThrow());
  }

  /** The number of Kooptians whose accounts are not disabled and whose vendor keys work. */
  public long countActiveImportKeys() {
    return jdbi.withHandle(
        h ->
            h.createQuery(
                    """
SELECT COUNT(*) FROM import_request
INNER JOIN kooptian ON kooptian.id = import_request.kooptian_id
WHERE ever_succeeded AND kooptian.enabled
AND kooptian.username NOT LIKE '%@hostfully.com'
AND kooptian.username NOT LIKE '%@kooptick.com'
AND kooptian.username NOT LIKE '%@booknola.com'
""")
                .mapTo(Long.class)
                .one());
  }

  /** The number of Kooptians whose accounts are not disabled and whose vendor keys work. */
  public long countEngagedKooptians() {
    return jdbi.withHandle(
        h ->
            h.createQuery(
                    """
SELECT COUNT(DISTINCT username) FROM invoice
INNER JOIN kooptian ON kooptian.id = kooptian_id
WHERE kooptian.enabled
AND kooptian.username NOT LIKE '%@hostfully.com'
AND kooptian.username NOT LIKE '%@kooptick.com'
AND kooptian.username NOT LIKE '%@booknola.com'
""")
                .mapTo(Long.class)
                .one());
  }

  private record ClientWithHostfullyOwner(Client client, HostfullyOwner owner) {}

  private record ImpStateRow(
      Kooptian kooptian,
      UUID requestId,
      Instant created,
      HostfullyCredentials credentials,
      ImpState state,
      boolean succeededEver) {}

  public class WithAdmin {
    public HostfullyCredentials getHostfullyCredentials(Kooptian kooptian) {
      String apiKey =
          jdbi.withHandle(
              h ->
                  h
                      .createQuery(
                          """
SELECT vendor_key FROM import_request WHERE kooptian_id = :kooptian_id ORDER BY created_ts DESC
""")
                      .bind("kooptian_id", kooptian.id())
                      .mapTo(String.class)
                      .stream()
                      .findFirst()
                      .orElseThrow());
      return hostfullyCredentials.create(apiKey);
    }

    public void destroyRequestIfPresent(ImpSpec request) {
      jdbi.useHandle(
          z ->
              z.useTransaction(
                  ht -> {
                    ht.createUpdate(
                            """
DELETE FROM vendor_import_state_blob_revision WHERE vendor = :vendor AND vendor_key = :vendor_key
""")
                        .bind("vendor", request.vendor())
                        .bind(
                            "vendor_key",
                            request.credentialsHostfully().orElseThrow().uuidOrApiKey())
                        .execute();
                    ht.createUpdate(
                            """
DELETE FROM vendor_import_state WHERE vendor = :vendor AND vendor_key = :vendor_key
""")
                        .bind("vendor", request.vendor())
                        .bind(
                            "vendor_key",
                            request.credentialsHostfully().orElseThrow().uuidOrApiKey())
                        .execute();
                    ht.createUpdate("DELETE FROM import_request WHERE id = :id")
                        .bind("id", request.id().value())
                        .execute();
                  }));
    }

    public void createRequest(ImpSpec request) {
      jdbi.useHandle(
          h ->
              h.createUpdate(
                      """
INSERT INTO import_request (id, vendor, vendor_key, kooptian_id)
VALUES (:id, :vendor, :vendor_key, :kooptian_id)
""")
                  .bind("id", request.id().value())
                  .bind("vendor", request.vendor().toString().toLowerCase())
                  .bind("vendor_key", request.credentialsHostfully().orElseThrow().uuidOrApiKey())
                  .bind("kooptian_id", request.kooptian().id())
                  .execute());
    }

    public void clearAttempts(Kooptian kooptian) {
      jdbi.useHandle(
          h -> {
            h.createUpdate(
                    """
DELETE FROM import_refresh_history WHERE kooptian_id = :id
""")
                .bind("id", kooptian.id())
                .execute();
            h.createUpdate(
                    """
DELETE FROM import_refresh_request WHERE kooptian_id = :id
""")
                .bind("id", kooptian.id())
                .execute();
          });
    }

    public void deleteKooptianRows(KtdbTable table, Kooptian kooptian) {
      switch (table) {
        case KOOPTIAN, KOOPTIAN_REVISION ->
            jdbi.useHandle(
                h ->
                    h.createUpdate("DELETE FROM %s WHERE id = :id".formatted(table))
                        .bind("id", kooptian.id())
                        .execute());
        default ->
            jdbi.useHandle(
                h ->
                    h.createUpdate("DELETE FROM %s WHERE kooptian_id = :id".formatted(table))
                        .bind("id", kooptian.id())
                        .execute());
      }
    }

    public void deleteVendorRows(KtdbTable table, String vendorKey) {
      jdbi.useHandle(
          h ->
              h.createUpdate("DELETE FROM %s WHERE vendor_key = :vendor_key".formatted(table))
                  .bind("vendor_key", vendorKey)
                  .execute());
    }

    public void deleteHostfullyRows(
        KtdbTable table, ImmutableCollection<? extends HasId<UUID>> entities) {
      if (entities.isEmpty()) {
        logger.atInfo().log("no entities to delete from %s", table.name().toLowerCase());
        return;
      }
      jdbi.useHandle(
          h ->
              h.createUpdate(
                      "DELETE FROM %s WHERE hostfully_id = ANY(CAST(:ids AS UUID[]))"
                          .formatted(table))
                  .bindByType(
                      "ids",
                      entities.stream().map(HasId::id).toList().toArray(),
                      GenericTypes.arrayType(UUID.class))
                  .execute());
    }
  }

  public class DbOfKooptian {
    private final Kooptian kooptian;

    private DbOfKooptian(Kooptian kooptian) {
      this.kooptian = kooptian;
    }

    public void run(Consumer<DbOfKooptian> cmd) {
      useLock(() -> cmd.accept(this));
    }

    void useLock(Runnable cmd) {
      ReentrantLock lock = lockByKooptian.computeIfAbsent(kooptian, (k) -> new ReentrantLock(true));
      lock.lock();
      try {
        cmd.run();
      } finally {
        lock.unlock();
      }
    }

    public Event getEvent(UUID eventId) {
      return withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.registerRowMapper(Event.class, ConstructorMapper.of(Event.class, ""))
                          .createQuery(
                              """
SELECT
  id,
  topic,
  detail::text as detail,
  severity,
  when_observed,
  when_persisted,
  when_reported,
  service,
  worth_mentioning_even_if_benign
FROM event
WHERE id = :event_id AND kooptian_id = :kooptian_id
""")
                          .bind("event_id", eventId)
                          .bind("kooptian_id", kooptian.id())
                          .mapTo(Event.class)
                          .one()));
    }

    <T> T withLock(Supplier<T> supplier) {
      ReentrantLock lock = lockByKooptian.computeIfAbsent(kooptian, (k) -> new ReentrantLock(true));
      lock.lock();
      try {
        return supplier.get();
      } finally {
        lock.unlock();
      }
    }

    public void upsertEvent(Event event) {
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.createUpdate(
                              """
INSERT INTO event (
  id,
  kooptian_id,
  topic,
  detail,
  severity,
  when_observed,
  when_reported,
  service,
  worth_mentioning_even_if_benign
) VALUES (
  :id,
  :kooptian_id,
  :topic,
  :detail::jsonb,
  :severity,
  :when_observed,
  :when_reported,
  :service,
  :worth_mentioning_even_if_benign
) ON CONFLICT (id) DO UPDATE SET when_reported = :when_reported;
""")
                          .bindPojo(event)
                          .bind("kooptian_id", kooptian.id())
                          .execute()));
    }

    /**
     * Performs the given update, changing the refresh's state in the database from {@link
     * ImpAttempt.Update#from()} to {@link ImpAttempt.Update#to()}. Only succeeds if the update's
     * {@link ImpAttempt.Update#from()} state still matches what's in the database. Otherwise,
     * throws a {@link StateOutOfDateException}.
     *
     * @return the updated attempt
     */
    public ImpAttempt updateAttemptState(ImpAttempt.Update update) throws StateOutOfDateException {
      // this is because I don't trust my own overview of how the various updates might interact.
      // we simplify the reasoning if we know that only Jooptick Ignite and - in specific, limited
      // ways - the frontend are mutating attempts. never Jooptick Imp.
      checkState(
          JooptickFlagz.IGNITE.get() || env == Env.TEST || app == App.CLI_TOOL,
          "can only update attempts from Jooptick Ignite");
      checkArgument(update.from().request().kooptian().equals(kooptian));
      checkArgument(update.from().request().vendor() == Vendor.HOSTFULLY);
      final var key = Math.random();
      logger.atInfo().log("about to update import attempt for %s [key=%s]", kooptian, key);
      ImpAttempt updated =
          withLock(
              () ->
                  jdbi.withHandle(
                      z ->
                          z.inTransaction(
                              h -> {
                                ImpAttempt asInDb =
                                    getImpAttempt(update.from().request()).orElseThrow();
                                if (!asInDb.state().equals(update.from().state())) {
                                  logger.atSevere().log(
                                      "will not update refresh state because in-mem state is stale,"
                                          + " id: %s",
                                      update.from().request().requestId());
                                  logger.atSevere().log(
                                      "stale state of %s: %s", update.from().state());
                                  logger.atSevere().log("fresh state of %s: %s", asInDb.state());
                                  // it is a bug if this ever happens, not something to code for.
                                  throw new StateOutOfDateException();
                                }
                                h.createUpdate(
                                        """
                                        UPDATE import_refresh_request SET
                                        when_acknowledged = :when_acked,
                                        when_terminated = :when_terminated,
                                        rejection_remark = :rejection_remark,
                                        did_succeed = :did_succeed,
                                        deadline = :deadline,
                                        needs_resurrection = :needs_resurrection
                                        WHERE id = :id
                                        """)
                                    .bind("id", update.from().request().requestId().value())
                                    .bind("when_acked", update.to().whenAckedByIgnite())
                                    .bind("when_terminated", update.to().whenEnded())
                                    .bind("rejection_remark", update.to().rejectionRemark())
                                    .bind("did_succeed", update.to().didSucceed())
                                    .bind("deadline", update.to().deadline())
                                    .bind("needs_resurrection", update.to().needsResurrection())
                                    .execute();
                                logger.atInfo().log(
                                    "updating import_refresh_request %s [key=%s] to: %s",
                                    update.from().request().requestId().value(), key, update.to());
                                String vendorKey =
                                    update
                                        .from()
                                        .request()
                                        .credentialsHostfully()
                                        .orElseThrow()
                                        .uuidOrApiKey();
                                if (update.to().didSucceed()
                                    || update.to().rejectionRemark().isPresent()) {
                                  ImpState oldState =
                                      getImpState(update.from().request()).orElseThrow();
                                  if (update.to().didSucceed()) {
                                    updateImp(
                                        h,
                                        oldState.withStatus(
                                            ImpSuccess.SUCCESS, ImpStatus.TERMINATED));
                                  } else {
                                    updateImp(
                                        h,
                                        oldState.withTerminalFailure(
                                            update.to().rejectionRemark().orElseThrow(),
                                            clock.rightNow()));
                                  }
                                }
                                if (update.to().whenEnded().isPresent()
                                    && update.to().rejectionRemark().isEmpty()) {
                                  logger.atInfo().log(
                                      "updating import_refresh_history for %s [key=%s]",
                                      kooptian, key);
                                  h.createUpdate(
                                          """
INSERT INTO import_refresh_history (kooptian_id, vendor, vendor_key, when_acknowledged_cumulative)
VALUES (:kooptian_id, 'hostfully', :vendor_key, :acks)
ON CONFLICT (vendor, vendor_key, kooptian_id) DO UPDATE SET when_acknowledged_cumulative = :acks
""")
                                      .bind("kooptian_id", update.from().request().kooptian().id())
                                      .bind("vendor_key", vendorKey)
                                      .bindArray(
                                          "acks",
                                          Long.class,
                                          update.getAckHistory(Duration.ofDays(3)).stream()
                                              .map(Instant::toEpochMilli)
                                              .collect(toImmutableList()))
                                      .execute();
                                }
                                ImpAttempt result =
                                    getImpAttempts(
                                            h, Optional.of(update.from().request().requestId()))
                                        .stream()
                                        .findAny()
                                        .orElseThrow();
                                logger.atInfo().log(
                                    "applied import attempt update for %s [key=%s]", kooptian, key);
                                return result;
                              })));
      logger.atInfo().log("returning from import attempt update for %s [key=%s]", kooptian, key);
      return updated;
    }

    public Optional<ImpAttempt> getImpAttempt(ImpAttempt.Request request) {
      return withLock(() -> Ktdb.this.getImpAttempt(request.requestId()));
    }

    private Optional<ImpState> getImpState(ImpAttempt.Request request) {
      checkArgument(request.kooptian().equals(kooptian));
      checkArgument(request.vendor() == Vendor.HOSTFULLY);
      return getImpStateHostfully(request.credentialsHostfully().orElseThrow());
    }

    public void updateImp(ImpState newState) {
      useLock(
          () -> {
            logger.atInfo().log(
                "import state update (history and blob omitted): %s",
                newState.withoutFailures().withoutBlobFromHostfully());
            jdbi.useHandle(
                z ->
                    z.useTransaction(
                        ht -> {
                          updateImp(ht, newState);
                        }));
          });
    }

    private void updateImp(Handle h, ImpState newState) {
      Optional<ImpStateRow> oldState = Ktdb.this.getImpState(h, newState.requestId());
      oldState.ifPresent(
          existing -> {
            if (existing.state.version() > newState.version()) {
              throw new MichaelException(
                  new AlertKey("tried to decrement import state version"),
                  "existing: %s, attempted: %s".formatted(existing, newState));
            }
          });
      boolean didVendorStateChange =
          didVendorStateChange(newState, oldState.map(ImpStateRow::state));
      newState
          .blobFromHostfully()
          .ifPresent(
              blob -> {
                try {
                  gson.toJson(blob);
                } catch (Exception e) {
                  logger.atSevere().withCause(e).log("could not serialize %s", blob);
                }
              });
      boolean succeeded = newState.successness() == ImpSuccess.SUCCESS;
      if (didVendorStateChange || succeeded) {
        // if we succeeded, we at least want to update the attempt timestamp.
        Instant mostRecentAttempt =
            didVendorStateChange
                ? clock.rightNow()
                : newState.lastVendorFetch().orElse(clock.rightNow());
        h.createUpdate(
                """
INSERT INTO vendor_import_state (
vendor, vendor_key, blob, most_recent_attempt_ts, most_recent_terminated, most_recent_succeeded
)
VALUES (
:vendor, :vendor_key, :blob::jsonb, :most_recent_attempt_ts, :terminated, :succeeded
)
ON CONFLICT (vendor, vendor_key)
DO UPDATE SET
blob = :blob::jsonb,
most_recent_attempt_ts = :most_recent_attempt_ts,
most_recent_terminated = :terminated,
most_recent_succeeded = :succeeded
""")
            .bind("vendor", newState.vendor().toString().toLowerCase())
            .bind("vendor_key", newState.vendorKey())
            .bind("blob", newState.blobFromHostfully().map(gson::toJson))
            .bind("terminated", newState.status() == ImpStatus.TERMINATED)
            .bind("succeeded", succeeded)
            .bind("most_recent_attempt_ts", mostRecentAttempt)
            .execute();
      } else {
        logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log(
            "not recording vendor data because blob and status didn't change:" + " %s",
            newState.requestId());
      }
      String summary = gson.toJson(newState.hostfullySummary());
      h.createUpdate(
              """
UPDATE import_request
SET most_recent_attempt_ts = :now,
most_recent_terminated = :terminated,
most_recent_succeeded = :succeeded,
most_recent_summary = :summary::jsonb,
past_failures = :past_failures::jsonb,
version = :version,
ever_succeeded = ever_succeeded or :succeeded,
most_recent_success_ts = CASE WHEN :succeeded THEN :now ELSE most_recent_success_ts END
WHERE id = :request_id
""")
          .bind("request_id", newState.requestId().value())
          .bind("now", clock.rightNow())
          .bind("terminated", newState.status() == ImpStatus.TERMINATED)
          .bind("succeeded", succeeded)
          .bind("summary", summary)
          .bind("past_failures", gson.toJson(newState.history()))
          .bind("version", newState.version())
          .execute();
      logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log(
          "post-update state summary for %s: %s", kooptian, summary);
    }

    public Optional<ImpState> getImpStateHostfully(HostfullyCredentials credentials) {
      return withLock(
          () -> getImpRequestHostfully(credentials).flatMap(Ktdb.this::getFullImpState));
    }

    public Optional<HostfullyImpBlob> getHostfullyBlobLatest() {
      return withLock(
          () ->
              jdbi.withHandle(
                      h ->
                          h
                              .createQuery(
                                  """
SELECT vs.vendor_key FROM import_request ir
INNER JOIN vendor_import_state vs ON ir.vendor_key = vs.vendor_key
WHERE kooptian_id = :kooptian_id AND ir.ever_succeeded AND ir.vendor = 'hostfully'
ORDER BY ir.most_recent_succeeded DESC limit 1;
""")
                              .bind("kooptian_id", kooptian.id())
                              .mapTo(String.class)
                              .stream()
                              .findFirst())
                  .flatMap(k -> this.getImpRequestHostfully(hostfullyCredentials.create(k)))
                  .flatMap(this::getHostfullyBlob));
    }

    public Optional<ImpStateLite> getImpStateHostfullyLite(HostfullyCredentials credentials) {
      return withLock(
          () -> getImpRequestHostfully(credentials).flatMap(Ktdb.this::getImpStateLite));
    }

    public Optional<ImpSpec> getImpRequestHostfully(HostfullyCredentials credentials) {
      try {
        return withLock(
            () ->
                jdbi.withHandle(
                    h ->
                        h.createQuery(
                                """
SELECT id, created_ts FROM import_request WHERE vendor = 'hostfully' AND vendor_key=:vendor_key
""")
                            .bind("vendor_key", credentials.uuidOrApiKey())
                            .map(
                                r ->
                                    new ImpSpec(
                                        new ImpSpecId(r.getColumn("id", UUID.class)),
                                        r.getColumn("created_ts", Instant.class),
                                        kooptian,
                                        Vendor.HOSTFULLY,
                                        Optional.of(credentials)))
                            .findOne()));
      } catch (RuntimeException e) {
        logger.atSevere().log(
            "failed to look up import_request with vendor_key=%s", credentials.uuidOrApiKey());
        throw e;
      }
    }

    public void upsertClients(ImmutableMap<HostfullyOwner, Client> clientByOwner) {
      logger.atInfo().log("upserting %s clients for %s", clientByOwner.size(), kooptian);
      useLock(
          () ->
              jdbi.useHandle(
                  z -> {
                    clientByOwner.forEach(
                        (owner, client) ->
                            z.useTransaction(
                                ht -> {
                                  Optional<Client> existing =
                                      ht
                                          .createQuery(
                                              """
SELECT c.id,
c.first_name,
c.last_name,
c.email,
c.mailing_address,
c.phone_number,
c.hostfully_id,
c.management_rate,
c.disabled_by_vendor
FROM hostfully_client
INNER JOIN client c on hostfully_client.hostfully_id = c.hostfully_id
INNER JOIN kooptian k on c.kooptian_id = k.id
WHERE c.hostfully_id = :owner_id AND kooptian_id = :kooptian_id
""")
                                          .bind("owner_id", owner.id().value())
                                          .bind("kooptian_id", kooptian.id())
                                          .bind("first_name", client.firstName())
                                          .bind("last_name", client.lastName())
                                          .bind("email", client.email())
                                          .map(
                                              row ->
                                                  new Client(
                                                      row.getColumn("id", UUID.class),
                                                      row.getColumn("first_name", String.class),
                                                      row.getColumn("last_name", String.class),
                                                      row.getColumn("email", String.class),
                                                      row.getColumn(
                                                          "mailing_address", String.class),
                                                      row.getColumn("phone_number", String.class),
                                                      Optional.ofNullable(
                                                          row.getColumn(
                                                              "management_rate", BigDecimal.class)),
                                                      row.getColumn(
                                                          "disabled_by_vendor", Boolean.class)))
                                          .stream()
                                          .findFirst();
                                  if (existing.isPresent() && existing.get().equals(client)) {
                                    logger.atInfo().log(
                                        "skipping client upsert because no change: %s equals %s",
                                        client, existing.get());
                                    return;
                                  }
                                  ht.createUpdate(
                                          """
INSERT INTO hostfully_client (hostfully_id, blob)
VALUES (:hostfully_id, :blob::jsonb)
ON CONFLICT (hostfully_id) DO UPDATE SET blob = :blob::jsonb;\
""")
                                      .bind("hostfully_id", owner.id().value())
                                      .bind("blob", owner.blob().toString())
                                      .execute();
                                  UUID clientId = existing.orElse(client).id();
                                  ht.createUpdate(
                                          """
INSERT INTO client (
id, kooptian_id, first_name, last_name, email, mailing_address, phone_number, hostfully_id,
management_rate
) VALUES (
:id::uuid,
:kooptian_id,
:first_name,
:last_name,
:email,
:mailing_address,
:phone_number,
:hostfully_id,
:management_rate
)
ON CONFLICT (id)
DO UPDATE SET
management_rate = :management_rate,
first_name = :first_name,
last_name = :last_name,
email = :email,
mailing_address = :mailing_address,
phone_number = :phone_number,
disabled_by_vendor = false
;\
""")
                                      .bind("kooptian_id", kooptian.id())
                                      .bind("id", clientId)
                                      .bind("last_name", client.lastName())
                                      .bind("first_name", client.firstName())
                                      .bind("email", client.email())
                                      .bind("mailing_address", client.mailingAddress())
                                      .bind("phone_number", client.phoneNumber())
                                      .bind("hostfully_id", owner.id().value())
                                      .bind("management_rate", owner.managementRate())
                                      .execute();
                                }));
                    // the absence of a client in Hostfully's response indicates its deactivation.
                    // not sure if they're doing a real delete or just disabling but regardless we
                    // learn of it via the absence of the client.
                    ImmutableSet<UUID> allClients =
                        z
                            .createQuery(
                                """
SELECT id, hostfully_id FROM client WHERE kooptian_id = :kooptian_id AND NOT disabled_by_vendor
""")
                            .bind("kooptian_id", kooptian.id())
                            .map(r -> r.getColumn("id", UUID.class))
                            .stream()
                            .collect(toImmutableSet());
                    ImmutableSet<UUID> extantClients =
                        clientByOwner.values().stream()
                            .map(Client::id)
                            .filter(allClients::contains)
                            .collect(toImmutableSet());
                    final var toArchive = Sets.difference(allClients, extantClients);
                    z.createUpdate(
                            """
UPDATE client SET disabled_by_vendor = true WHERE id = ANY(CAST(:ids AS UUID[]))
""")
                        .bindByType("ids", toArchive.toArray(), GenericTypes.arrayType(UUID.class))
                        .execute();
                  }));
    }

    public void upsertRealties(ImmutableMap<HostfullyProperty, Realty> realtyByProperty) {
      logger.atInfo().log("upserting %s realties for %s", realtyByProperty.size(), kooptian);
      useLock(
          () ->
              jdbi.useHandle(
                  h -> {
                    h.useTransaction(
                        t -> {
                          ImmutableMap<HostfullyPropertyId, RealtyHostfully>
                              existingRealtyByPropertyId =
                                  getRealtiesHostfully(t).stream()
                                      .collect(
                                          toImmutableMap(RealtyHostfully::hostfullyId, r -> r));
                          {
                            PreparedBatch propertyUpdateBatch =
                                t.prepareBatch(
                                    """
                                    INSERT INTO hostfully_realty (hostfully_id, blob)
                                    VALUES (:hostfully_id, :blob::jsonb)
                                    ON CONFLICT (hostfully_id) DO UPDATE SET blob = :blob::jsonb
                                    """);
                            realtyByProperty.keySet().stream()
                                .filter(
                                    property -> {
                                      RealtyHostfully existing =
                                          existingRealtyByPropertyId.get(property.id());
                                      if (existing == null) {
                                        return true;
                                      }
                                      return wasRealtyChanged(
                                              existing, realtyByProperty.get(property))
                                          && !existing.blob().equals(property.blob().orElseThrow());
                                    })
                                .forEach(
                                    property ->
                                        propertyUpdateBatch
                                            .bind("hostfully_id", property.id().value())
                                            .bind("blob", property.blob().orElseThrow().toString())
                                            .add());
                            propertyUpdateBatch.execute();
                          }
                          {
                            PreparedBatch realtyInsertBatch =
                                t.prepareBatch(
                                    """
-- there is a stored procedure that inserts the missing hostfully_revision column for us.
-- noinspection SqlInsertValues
INSERT INTO realty (
id,
kooptian_id,
name,
address,
client_id,
time_zone_id,
cleaning_fee_cents,
archived,
disabled_by_vendor,
hostfully_id
) VALUES (
:id,
:kooptian_id,
:name,
:address::jsonb,
:client_id,
:time_zone_id,
:cleaning_fee_cents,
:archived,
:disabled_by_vendor,
:hostfully_id
)
""");
                            realtyByProperty.entrySet().stream()
                                .filter(
                                    e -> !existingRealtyByPropertyId.containsKey(e.getKey().id()))
                                .forEach(
                                    e -> {
                                      HostfullyProperty property = e.getKey();
                                      Realty realty = e.getValue();
                                      realtyInsertBatch
                                          .bind("id", realty.id())
                                          .bind("kooptian_id", kooptian.id())
                                          .bind("name", realty.name())
                                          .bind("address", gson.toJson(realty.address()))
                                          .bind("client_id", realty.client().map(Client::id))
                                          .bind("time_zone_id", realty.timeZoneId())
                                          .bind("cleaning_fee_cents", realty.cleaningFeeCents())
                                          .bind("archived", !property.isActive())
                                          .bind("disabled_by_vendor", !property.isActive())
                                          .bind("hostfully_id", property.id().value())
                                          .add();
                                    });
                            realtyInsertBatch.execute();
                          }
                          {
                            ImmutableList<Map.Entry<HostfullyProperty, Realty>> realtiesChanged =
                                realtyByProperty.entrySet().stream()
                                    .filter(
                                        e ->
                                            existingRealtyByPropertyId.containsKey(e.getKey().id()))
                                    .filter(
                                        e -> {
                                          HostfullyProperty property = e.getKey();
                                          Realty realty = e.getValue();
                                          return wasRealtyChanged(
                                              existingRealtyByPropertyId.get(property.id()),
                                              realty);
                                        })
                                    .collect(toImmutableList());

                            {
                              PreparedBatch realtyUpdateBatch =
                                  t.prepareBatch(
                                      """
                                      UPDATE realty
                                      SET client_id = :client_id,
                                      name = :name,
                                      time_zone_id = :time_zone_id,
                                      cleaning_fee_cents = :cleaning_fee_cents,
                                      disabled_by_vendor = :disabled_by_vendor
                                      WHERE id = :realty_id
                                      """);
                              realtiesChanged.forEach(
                                  e -> {
                                    HostfullyProperty property = e.getKey();
                                    Realty realty = e.getValue();
                                    logger.atInfo().log(
                                        "realty %s had vendor changes and was updated for %s",
                                        realty.id(), kooptian);
                                    realtyUpdateBatch
                                        .bind(
                                            "client_id",
                                            realty.client().map(Client::id).orElse(null))
                                        .bind("name", realty.name())
                                        .bind("realty_id", realty.id())
                                        .bind("time_zone_id", realty.timeZoneId())
                                        .bind("cleaning_fee_cents", realty.cleaningFeeCents())
                                        .bind("disabled_by_vendor", !property.isActive())
                                        .add();
                                  });
                              realtyUpdateBatch.execute();
                            }
                            /*
                             Make sure all this realty's bookings use the latest realty_revision.
                             Otherwise, we could get some weird outcomes, e.g., if the client (the
                             owner of the property) has changed, such as invoices with bookings
                             on them for the wrong client. Usage is wasted here, but we can prune
                             unused intermediate changes retroactively if it gets to be too much.
                            */
                            {
                              // this seeming no-op works because the booking's realty_revision
                              // gets bumped up whenever there's an update or insert.
                              PreparedBatch bookingUpdateBatch =
                                  t.prepareBatch(
                                      """
UPDATE booking SET realty_id = realty_id WHERE realty_id = :realty_id;
""");
                              realtiesChanged.forEach(
                                  e ->
                                      bookingUpdateBatch
                                          .bind("realty_id", e.getValue().id())
                                          .add());
                              bookingUpdateBatch.execute();
                            }
                          }
                        });
                    // same as for clients, the absence of a realty in Hostfully's response
                    // indicates that the realty was in some way deactivated on the vendor side.

                    ImmutableSet<UUID> hithertoActiveRealties =
                        h
                            .createQuery(
                                """
SELECT id FROM realty WHERE kooptian_id = :kooptian_id AND NOT disabled_by_vendor AND NOT archived
""")
                            .bind("kooptian_id", kooptian.id())
                            .mapTo(UUID.class)
                            .stream()
                            .collect(toImmutableSet());
                    ImmutableSet<UUID> extantRealties =
                        realtyByProperty.values().stream()
                            .map(Realty::id)
                            .filter(hithertoActiveRealties::contains)
                            .collect(toImmutableSet());
                    final var toFlag = Sets.difference(hithertoActiveRealties, extantRealties);
                    h.createUpdate(
                            """
UPDATE realty SET disabled_by_vendor = true WHERE id = ANY(CAST(:ids AS UUID[]))
""")
                        .bindByType("ids", toFlag.toArray(), GenericTypes.arrayType(UUID.class))
                        .execute();
                  }));
    }

    private ImmutableList<RealtyHostfully> getRealtiesHostfully(Handle ht) {
      Query query =
          ht.createQuery(
                  """
SELECT
  realty.id,
  name,
  client_id,
  address::text,
  time_zone_id,
  hr.hostfully_id,
  hr.blob::text,
  cleaning_fee_cents,
  disabled_by_vendor
FROM realty INNER JOIN hostfully_realty hr on realty.hostfully_id = hr.hostfully_id
WHERE realty.kooptian_id = :kooptian_id
""")
              .bind("kooptian_id", kooptian.id());
      return getRealtiesHostfully(ht, query);
    }

    private boolean wasRealtyChanged(RealtyHostfully oldRealty, Realty newRealty) {
      return (!oldRealty.realty().client().equals(newRealty.client()))
          || !oldRealty.realty().name().equals(newRealty.name())
          || oldRealty.realty().timeZoneId().isEmpty() && newRealty.timeZoneId().isPresent()
          || oldRealty.realty().disabledByVendor() != newRealty.disabledByVendor();
    }

    private ImmutableList<RealtyHostfully> getRealtiesHostfully(Handle ht, Query query) {
      return query
          .map(
              (r, k) -> {
                Optional<Client> client =
                    Optional.ofNullable(r.getObject("client_id", UUID.class))
                        .flatMap(id -> getClient(ht, id));
                int cleaningFeeOrZero = r.getInt("cleaning_fee_cents");
                Optional<Integer> cleaningFee =
                    Optional.ofNullable(r.wasNull() ? null : cleaningFeeOrZero);
                return new RealtyHostfully(
                    new Realty(
                        r.getObject("id", UUID.class),
                        r.getString("name"),
                        gson.fromJson(r.getString("address"), StreetAddress.class),
                        client,
                        Optional.ofNullable(r.getString("time_zone_id")).map(ZoneId::of),
                        cleaningFee,
                        r.getBoolean("disabled_by_vendor")),
                    new HostfullyPropertyId(r.getString("hostfully_id")),
                    JsonParser.parseString(r.getString("blob")).getAsJsonObject());
              })
          .collect(toImmutableList());
    }

    private Optional<Client> getClient(Handle h, UUID clientId) {
      return h.createQuery(
              """
SELECT id, kooptian_id, first_name, last_name, email, mailing_address, phone_number,
       management_rate, disabled_by_vendor
FROM client INNER JOIN hostfully_client hc on client.hostfully_id = hc.hostfully_id
WHERE kooptian_id = :kooptian_id AND id = :client_id
""")
          .bind("kooptian_id", kooptian.id())
          .bind("client_id", clientId)
          .map(
              (r, k) ->
                  new Client(
                      r.getObject("id", UUID.class),
                      r.getString("first_name"),
                      r.getString("last_name"),
                      r.getString("email"),
                      r.getString("mailing_address"),
                      r.getString("phone_number"),
                      Optional.ofNullable(r.getBigDecimal("management_rate")),
                      r.getBoolean("disabled_by_vendor")))
          .findOne();
    }

    public void upsertBookings(
        Realty realty, ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder) {
      useLock(
          () ->
              jdbi.useHandle(
                  h -> h.useTransaction(t -> upsertBookings(realty, bookingByLeadAndOrder, h))));
    }

    private void upsertBookings(
        Realty realty,
        ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder,
        Handle h) {
      // I have absolutely no clue how we got into a state where bookings have an uninitialized fee
      // list (not even the synthetically generated fee!) and yet have a known order id. But we did.
      record BookingIdAndNamedFees(UUID id, Optional<JsonElement> namedFees) {}
      ImmutableMap<UUID, Optional<JsonElement>> namedFeesByBookingId =
          h.createQuery(
                  """
SELECT b.id, rj.blob::text as named_fees, o.blob::text as order_blob FROM booking b
INNER JOIN hostfully_booking_order o ON b.hostfully_order_id = o.hostfully_id
INNER JOIN raw_json rj ON b.named_fees_blob_id = rj.id
WHERE hostfully_order_id IS NOT NULL;
""")
              .map(
                  r ->
                      new BookingIdAndNamedFees(
                          r.getColumn("id", UUID.class),
                          Optional.ofNullable(r.getColumn("named_fees", String.class))
                              .map(JsonParser::parseString)))
              .collect(toImmutableMap(BookingIdAndNamedFees::id, BookingIdAndNamedFees::namedFees));
      ImmutableMap<HostfullyLeadId, FromDb.BookingHostfully> existingBookingByLeadId =
          getBookingsHostfully(h, realty).stream()
              .collect(toImmutableMap(e -> e.lead().id(), e -> e));
      ImmutableMap<HostfullyLeadId, FromDb.BookingHostfully> upsertableBookingByLeadId =
          bookingByLeadAndOrder.entrySet().stream()
              .map(
                  e ->
                      new FromDb.BookingHostfully(
                          e.getValue(), e.getKey().lead(), e.getKey().order()))
              .filter(
                  bh -> bh.booking().start().isAfter(clock.rightNow().minus(Duration.ofDays(366))))
              .filter(
                  newBooking -> {
                    FromDb.BookingHostfully oldBooking =
                        existingBookingByLeadId.get(newBooking.lead().id());
                    return oldBooking == null
                        || isBookingChanged(
                            oldBooking,
                            newBooking,
                            namedFeesByBookingId.getOrDefault(
                                oldBooking.booking().id(), Optional.empty()));
                  })
              .collect(toImmutableMap(e -> e.lead().id(), e -> e));
      logger.atInfo().log(
          "applying %s/%s booking updates to realty %s, owner %s, %s",
          upsertableBookingByLeadId.size(),
          bookingByLeadAndOrder.size(),
          realty.id(),
          realty.client().map(Client::email).orElse("unspecified"),
          kooptian);
      h.useTransaction(
          t -> {
            PreparedBatch leadBatch =
                t.prepareBatch(
                    """
INSERT INTO hostfully_booking_lead (hostfully_id, blob)
VALUES (:hostfully_id, :blob::jsonb)
ON CONFLICT (hostfully_id) DO UPDATE SET blob = :blob::jsonb;
""");
            upsertableBookingByLeadId.entrySet().stream()
                .filter(
                    e -> {
                      Optional<FromDb.BookingHostfully> oldBooking =
                          Optional.ofNullable(existingBookingByLeadId.get(e.getKey()));
                      FromDb.BookingHostfully newBooking = e.getValue();
                      if (oldBooking.isEmpty()) {
                        return true;
                      }
                      return leadsDiffer(oldBooking, newBooking);
                    })
                .forEach(
                    e ->
                        leadBatch
                            .bind("hostfully_id", e.getValue().lead().id().value())
                            .bind("blob", e.getValue().lead().blob().toString())
                            .add());
            leadBatch.execute();
            PreparedBatch orderBatch =
                t.prepareBatch(
                    """
INSERT INTO hostfully_booking_order (hostfully_id, blob, hostfully_lead_id)
VALUES (:hostfully_id, :blob::jsonb, :hostfully_lead_id)
ON CONFLICT (hostfully_lead_id)
  WHERE hostfully_id IS NULL DO UPDATE SET blob = :blob::jsonb, hostfully_id = :hostfully_id;
""");
            upsertableBookingByLeadId.entrySet().stream()
                .filter(
                    e -> {
                      if (e.getValue().order().isEmpty()) {
                        return false;
                      }
                      HostfullyOrder order = e.getValue().order().orElseThrow();
                      if (order.orderId().isPresent()
                          && order
                              .orderId()
                              .orElseThrow()
                              .id()
                              .toString()
                              .equals("5ed8d728-faf5-4587-8dc7-3b238d300be8")) {
                        logger.atInfo().log(
                            "encountered order with id %s",
                            order.orderId().map(HostfullyOrderId::id));
                      }
                      Optional<FromDb.BookingHostfully> oldOrder =
                          Optional.ofNullable(existingBookingByLeadId.get(e.getKey()));
                      return didOrderChange(
                          oldOrder,
                          new HostfullyLeadAndOrder(e.getValue().lead(), e.getValue().order()));
                    })
                .forEach(
                    e -> {
                      HostfullyOrder order = e.getValue().order().orElseThrow();
                      Optional<HostfullyOrderId> orderId = order.orderId();
                      orderBatch
                          .bind("hostfully_id", orderId.map(HostfullyOrderId::id))
                          .bind("blob", order.blob().toString())
                          .bind("hostfully_lead_id", e.getValue().lead().id().value())
                          .add();
                    });
            try {
              orderBatch.execute();
            } catch (Exception e) {
              logger.atSevere().withCause(e).log("failed to update order batch");
            }
          });
      ImmutableMap<HostfullyLeadId, String> namedFeesByLeadId =
          upsertableBookingByLeadId.entrySet().stream()
              .collect(
                  toImmutableMap(
                      Map.Entry::getKey,
                      e -> {
                        HostfullyBookingNormalized normalized = normalizedBooking(e.getValue());
                        return gson.toJson(Lists.newArrayList(normalized.fees()));
                      }));
      h.useTransaction(
          t -> {
            PreparedBatch namedFeesBatch =
                t.prepareBatch(
                    """
INSERT INTO raw_json (blob) VALUES (:named_fees::jsonb) ON CONFLICT DO NOTHING
""");
            namedFeesByLeadId
                .values()
                .forEach(namedFees -> namedFeesBatch.bind("named_fees", namedFees).add());
            namedFeesBatch.execute();
          });
      h.useTransaction(
          t -> {
            PreparedBatch namedFeesAuthBatch =
                t.prepareBatch(
                    """
INSERT INTO raw_json_kooptian (raw_json_id, kooptian_id)
VALUES (encode(sha512(:named_fees::jsonb::text::bytea), 'hex'), :kooptian_id)
ON CONFLICT DO NOTHING
""");
            namedFeesByLeadId
                .values()
                .forEach(
                    namedFees ->
                        namedFeesAuthBatch
                            .bind("named_fees", namedFees)
                            .bind("kooptian_id", kooptian.id())
                            .add());
            namedFeesAuthBatch.execute();
          });
      h.useTransaction(
          t -> {
            PreparedBatch bookingBatch =
                t.prepareBatch(
                    """
-- noinspection SqlInsertValues
/*
the reason we disable SqlInsertValues is that we have a postgres trigger for finding and injecting
the latest revisions for realty, lead, and order.
*/
INSERT INTO booking (
id,
start_ts,
end_ts,
realty_id,
hostfully_lead_id,
hostfully_order_id,
guest_first_name,
guest_last_name,
revenue_cents,
named_fees_blob_id,
status,
platform
)
VALUES (
:id,
:start_ts,
:end_ts,
:realty_id,
:hostfully_lead_id,
:hostfully_order_id,
:guest_first_name,
:guest_last_name,
:revenue_cents,
encode(sha512(:named_fees::jsonb::text::bytea), 'hex'),
:status,
:platform
)
ON CONFLICT (realty_id, hostfully_lead_id) DO UPDATE SET
start_ts = :start_ts,
end_ts = :end_ts,
hostfully_order_id = coalesce(booking.hostfully_order_id, :hostfully_order_id),
guest_first_name = :guest_first_name,
guest_last_name = :guest_last_name,
revenue_cents = :revenue_cents,
named_fees_blob_id = encode(sha512(:named_fees::jsonb::text::bytea), 'hex'),
status = :status,
platform = :platform
;
""");
            upsertableBookingByLeadId.forEach(
                (key, value) -> {
                  Booking booking = value.booking();
                  HostfullyBookingNormalized normalized = normalizedBooking(value);
                  Optional<String> oldStatus =
                      Optional.ofNullable(existingBookingByLeadId.get(key))
                          .flatMap(b -> b.lead().status());
                  // Hostfully converts statuses eventually to ARCHIVED. Don't.
                  boolean useOld =
                      oldStatus.isPresent()
                          && normalized.status().orElse("").toLowerCase().contains("archive");
                  String namedFees = namedFeesByLeadId.get(key);
                  bookingBatch
                      .bind("id", booking.id())
                      .bind("start_ts", booking.start())
                      .bind("end_ts", booking.end())
                      .bind("realty_id", realty.id())
                      .bind("hostfully_lead_id", value.lead().id().value())
                      .bind(
                          "hostfully_order_id",
                          value
                              .order()
                              .flatMap(o -> o.orderId().map(HostfullyOrderId::value))
                              .orElse(null))
                      .bind("guest_first_name", normalized.guest().firstName())
                      .bind("guest_last_name", normalized.guest().lastName())
                      .bind("revenue_cents", normalized.guestPaymentCentsImaginary())
                      .bind("named_fees", namedFees)
                      .bind("status", useOld ? oldStatus : normalized.status())
                      .bind("platform", normalized.platform())
                      .add();
                });
            bookingBatch.execute();
          });
      logger.atInfo().log(
          "applied %s/%s booking updates to realty %s, owner %s, %s",
          upsertableBookingByLeadId.size(),
          bookingByLeadAndOrder.size(),
          realty.id(),
          realty.client().map(Client::email).orElse("unspecified"),
          kooptian);
    }

    @VisibleForTesting
    public ImmutableMap<Booking, HostfullyLeadAndOrder> getBookingsHostfully(Realty realty) {
      return withLock(
          () ->
              jdbi.withHandle(h -> getBookingsHostfully(h, realty)).stream()
                  .collect(
                      toImmutableMap(
                          FromDb.BookingHostfully::booking,
                          b -> new HostfullyLeadAndOrder(b.lead(), b.order()))));
    }

    private ImmutableList<FromDb.BookingHostfully> getBookingsHostfully(Handle h, Realty realty) {
      return h
          .createQuery(
              """
SELECT b.id AS id,
  start_ts,
  end_ts,
  b.status,
  revenue_cents::text,  -- because JDBI does not handle nullable int values
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob,
  platform
FROM hostfully_booking_lead_revision l
INNER JOIN booking b
  ON b.hostfully_lead_id = l.hostfully_id
  AND b.hostfully_lead_revision = l.revision
LEFT OUTER JOIN hostfully_booking_order_revision o
  ON b.hostfully_lead_id = o.hostfully_lead_id
  AND b.hostfully_order_revision = o.revision
INNER JOIN realty r ON b.realty_id = r.id
INNER JOIN kooptian k ON r.kooptian_id = k.id
WHERE r.kooptian_id = :kooptian_id
AND r.id = :realty_id
""")
          .bind("realty_id", realty.id())
          .bind("kooptian_id", kooptian.id())
          .map((row, ctx) -> getBookingHostfully(row))
          .stream()
          .collect(toImmutableList());
    }

    private Boolean leadsDiffer(
        Optional<FromDb.BookingHostfully> existing, FromDb.BookingHostfully current) {
      return existing.map(e -> !(e.lead().blob()).equals((current.lead().blob()))).orElse(true);
    }

    private Boolean didOrderChange(
        Optional<FromDb.BookingHostfully> old, HostfullyLeadAndOrder newLeadOrder) {
      return newLeadOrder.order().isPresent()
          && old.map(
                  e ->
                      e.order()
                          .map(
                              eo -> {
                                ImmutableJsonObject existing = eo.blob();
                                ImmutableJsonObject newest = newLeadOrder.order().get().blob();
                                return !existing.equals(newest);
                              })
                          .orElse(true))
              .orElse(true);
    }

    private FromDb.BookingHostfully getBookingHostfully(ResultSet row) throws SQLException {
      UUID id = row.getObject("id", UUID.class);
      Instant start = row.getTimestamp("start_ts").toInstant();
      Instant end = row.getTimestamp("end_ts").toInstant();
      String revenueCents = row.getString("revenue_cents");
      Optional<String> status = Optional.ofNullable(row.getString("status"));
      String platform = row.getString("platform");
      Optional<HostfullyOrder> order =
          Optional.ofNullable(row.getObject("order_blob", String.class))
              .map(o -> new HostfullyOrder(JsonParser.parseString(o).getAsJsonObject()));
      HostfullyLead lead =
          new HostfullyLead(
              JsonParser.parseString(row.getObject("lead_blob", String.class)).getAsJsonObject());
      return new FromDb.BookingHostfully(
          new Booking(
              id,
              start,
              end,
              status,
              Optional.ofNullable(revenueCents).map(Integer::parseInt),
              platform),
          lead,
          order);
    }

    public ImmutableMap<HostfullyOwner, Client> getClientsHostfully() {
      return withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createQuery(
                              """
SELECT id, hc.hostfully_id, first_name, last_name, email, mailing_address, phone_number,
       management_rate, blob::text, disabled_by_vendor
FROM client INNER JOIN hostfully_client hc on client.hostfully_id = hc.hostfully_id
WHERE client.kooptian_id = :kooptian_id
""")
                          .bind("kooptian_id", this.kooptian.id())
                          .map(
                              (r, k) ->
                                  new ClientWithHostfullyOwner(
                                      new Client(
                                          r.getObject("id", UUID.class),
                                          r.getString("first_name"),
                                          r.getString("last_name"),
                                          r.getString("email"),
                                          r.getString("mailing_address"),
                                          r.getString("phone_number"),
                                          Optional.ofNullable(r.getBigDecimal("management_rate")),
                                          r.getBoolean("disabled_by_vendor")),
                                      new HostfullyOwner(
                                          new HostfullyOwnerId(r.getString("hostfully_id")),
                                          Optional.ofNullable(r.getBigDecimal("management_rate")),
                                          Json.toImmutable(
                                              JsonParser.parseString(r.getString("blob"))
                                                  .getAsJsonObject()))))
                          .collect(toImmutableMap(co -> co.owner, co -> co.client))));
    }

    public ImmutableMap<HostfullyPropertyId, Realty> getRealtiesHostfully() {
      return withLock(
          () ->
              jdbi.withHandle(h -> h.inTransaction(this::getRealtiesHostfully)).stream()
                  .collect(toImmutableMap(RealtyHostfully::hostfullyId, RealtyHostfully::realty)));
    }

    @VisibleForTesting
    Optional<FromDb.BookingHostfully> getBookingHostfully(HostfullyLeadId leadId) {
      return jdbi.withHandle(h -> getBookingHostfully(h, leadId));
    }

    private Optional<FromDb.BookingHostfully> getBookingHostfully(
        Handle h, HostfullyLeadId leadId) {
      return h
          .createQuery(
              """
SELECT b.id AS id,
  start_ts,
  end_ts,
  b.status,
  revenue_cents::text,  -- because JDBI does not handle nullable int values
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob,
  platform
FROM hostfully_booking_lead_revision l
INNER JOIN booking b
  ON b.hostfully_lead_id = l.hostfully_id
  AND b.hostfully_lead_revision = l.revision
LEFT OUTER JOIN hostfully_booking_order_revision o
  ON b.hostfully_lead_id = o.hostfully_lead_id
  AND b.hostfully_order_revision = o.revision
INNER JOIN realty r ON b.realty_id = r.id
INNER JOIN kooptian k ON r.kooptian_id = k.id
WHERE l.hostfully_id = :lead_id
AND r.kooptian_id = :kooptian_id
""")
          .bind("lead_id", leadId.value())
          .bind("kooptian_id", kooptian.id())
          .map((row, ctx) -> getBookingHostfully(row))
          .stream()
          .findFirst();
    }

    public ImmutableList<HostfullyLeadAndOrder> getDebugBookingsByRealty(UUID realtyId) {
      return jdbi.withHandle(
          h ->
              h
                  .createQuery(
                      """
SELECT b.id AS id,
  start_ts,
  end_ts,
  b.status,
  revenue_cents::text,  -- because JDBI does not handle nullable int values
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob,
  platform
FROM hostfully_booking_lead_revision l
INNER JOIN booking b
  ON b.hostfully_lead_id = l.hostfully_id
  AND b.hostfully_lead_revision = l.revision
LEFT OUTER JOIN hostfully_booking_order_revision o
  ON b.hostfully_lead_id = o.hostfully_lead_id
  AND b.hostfully_order_revision = o.revision
INNER JOIN realty r ON b.realty_id = r.id
INNER JOIN kooptian k ON r.kooptian_id = k.id
WHERE r.kooptian_id = :kooptian_id
AND r.id = :realty_id
""")
                  .bind("realty_id", realtyId)
                  .bind("kooptian_id", kooptian.id())
                  .map((row, ctx) -> getBookingHostfully(row))
                  .map(row -> new HostfullyLeadAndOrder(row.lead(), row.order()))
                  .stream()
                  .collect(toImmutableList()));
    }

    public Optional<RealtyHostfully> getRealtyHostfully(HostfullyPropertyId id) {
      return withLock(() -> jdbi.withHandle(h -> getRealtyHostfully(h, id)));
    }

    private Optional<RealtyHostfully> getRealtyHostfully(
        Handle ht, HostfullyPropertyId propertyId) {
      Query query =
          ht.createQuery(
                  """
SELECT
  realty.id,
  name,
  client_id,
  address::text,
  time_zone_id,
  hr.hostfully_id,
  hr.blob::text,
  cleaning_fee_cents,
  disabled_by_vendor
FROM realty INNER JOIN hostfully_realty hr on realty.hostfully_id = hr.hostfully_id
WHERE realty.kooptian_id = :kooptian_id AND hr.hostfully_id = :property_id
""")
              .bind("kooptian_id", kooptian.id())
              .bind("property_id", propertyId.value());
      return getRealtiesHostfully(ht, query).stream().findFirst();
    }

    public Optional<HostfullyImpBlob> getHostfullyBlob(ImpSpec req) {
      checkArgument(req.kooptian().equals(this.kooptian), "%s does not own %s", kooptian, req);
      return withLock(
          () ->
              jdbi.withHandle(h -> Ktdb.this.getImpState(h, req.id()))
                  .flatMap(i -> i.state().blobFromHostfully()));
    }

    /** Returns true if the attempt was inserted, false otherwise. */
    public boolean insertAttemptRequestUnlessPresent(ImpAttempt.Request req) {
      checkArgument(req.kooptian().equals(this.kooptian), "%s does not own %s", kooptian, req);
      return withLock(
          () ->
              jdbi.withHandle(
                  handle ->
                      handle.inTransaction(
                          h -> {
                            ImmutableSet<Optional<HostfullyCredentials>> unfinished =
                                getUnderwayImps(h).stream()
                                    .map(i -> i.request().credentialsHostfully())
                                    .collect(toImmutableSet());
                            if (unfinished.contains(req.credentialsHostfully())) {
                              logger.atWarning().log(
                                  "not inserting refresh request %s because an import is already in"
                                      + " progress for the requested API key",
                                  req.requestId());
                              return false;
                            }
                            int modified =
                                h.createUpdate(
                                        """
INSERT INTO import_refresh_request (
  id, vendor, vendor_key, kooptian_id, requested_by_ignite
)
VALUES (:id, :vendor, :vendor_key, :kooptian_id, :requested_by_ignite)
ON CONFLICT (vendor, vendor_key) DO NOTHING
""")
                                    .bind("id", req.requestId().id())
                                    .bind("vendor", req.vendor().toString().toLowerCase())
                                    .bind(
                                        "vendor_key",
                                        req.credentialsHostfully().orElseThrow().uuidOrApiKey())
                                    .bind("kooptian_id", req.kooptian().id())
                                    .bind(
                                        "requested_by_ignite",
                                        req.origin() == ImpAttempt.Origin.IGNITE)
                                    .execute();
                            return modified > 0;
                          })));
    }

    public void deleteAttemptIfPresent(ImpAttempt attempt) {
      deleteAttemptIfPresent(attempt.request());
    }

    public void deleteAttemptIfPresent(ImpAttempt.Request request) {
      checkArgument(request.kooptian().equals(kooptian));
      logger.atInfo().log(
          "deleting attempt (if present) for %s: %s", request.kooptian(), request.requestId());
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.createUpdate(
                              """
DELETE FROM import_refresh_request WHERE id = :id
""")
                          .bind("id", request.requestId().value())
                          .execute()));
    }

    public void updateEmailState(InvoiceEmail.Update update) {
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.useTransaction(
                          t -> {
                            KooptianEmailHistory history = ensureFresh(t, update.from());
                            InvoiceEmail to = update.to();
                            t.createUpdate(
                                    """
UPDATE invoice_email SET
when_acked = :when_acked,
when_failed = :when_failed,
when_succeeded = :when_succeeded,
error_remark = :error_remark,
rejection_remark = :rejection_remark,
terminated = :terminated
WHERE id = :id
""")
                                .bind("id", to.id().value())
                                .bind("when_acked", to.whenAckedByIgnite())
                                .bind("when_failed", to.whenFailed())
                                .bind("when_succeeded", to.whenSucceeded())
                                .bind("error_remark", to.errorRemark())
                                .bind("rejection_remark", to.rejectionRemark())
                                .bind("terminated", to.terminated())
                                .execute();
                            if (update.from().whenAckedByIgnite().isEmpty()
                                && update.to().whenAckedByIgnite().isPresent()
                                && update.to().rejectionRemark().isEmpty()) {
                              // I think it's safe not to count rejections towards the rate limit.
                              // It's definitely a better user experience.
                              t.createUpdate(
                                      """
INSERT INTO req_rep_history (kooptian_id, is_invoice_email, cumulative_acks) VALUES (
  :kooptian_id,
  true,
  :acks
)
ON CONFLICT (kooptian_id, is_invoice_email) WHERE is_invoice_email
DO UPDATE SET cumulative_acks = :acks;
""")
                                  .bind("kooptian_id", kooptian.id())
                                  .bind("invoice_email_id", to.id())
                                  .bindArray(
                                      "acks",
                                      Long.class,
                                      history
                                          .withNewAck(clock.rightNow(), Duration.ofDays(3))
                                          .stream()
                                          .map(Instant::toEpochMilli)
                                          .collect(toImmutableList()))
                                  .execute();
                            }
                          })));
    }

    private KooptianEmailHistory ensureFresh(Handle t, InvoiceEmail email) {
      Optional<InvoiceEmailKooptianHistory> dbStateMaybe = getInvoiceEmail(t, email.id());
      Ktdb.checkFresh(dbStateMaybe.isPresent(), "email no longer in db: %s", email);
      InvoiceEmail dbState = dbStateMaybe.get().email();
      Ktdb.checkFresh(
          dbState.equals(email), "email out of date: have %s, db has %s", email, dbState);
      return dbStateMaybe.get().history();
    }

    private Optional<InvoiceEmailKooptianHistory> getInvoiceEmail(Handle t, InvoiceEmailId id) {
      return t.createQuery(
              """
SELECT e.id,
  c.email as recipient,
  c.first_name as recipient_first_name,
  when_requested,
  when_acked,
  when_succeeded,
  when_failed,
  error_remark,
  rejection_remark,
  batch_id,
  pdf_spec::text,
  i.name,
  k.*,
  k.test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee,
  rrh.cumulative_acks
FROM invoice_email e
INNER JOIN invoice i on e.invoice_id = i.id
INNER JOIN client c on i.client_id = c.id
INNER JOIN kooptian k on c.kooptian_id = k.id
-- this left join should not increase the number of rows returned.
-- the database should ensure that there is only one req_rep_history row with is_invoice_email=true.
LEFT JOIN req_rep_history rrh on (rrh.is_invoice_email = true and rrh.kooptian_id = k.id)
WHERE e.id = :id
""")
          .bind("id", id.value())
          .map(Ktdb.this::rowToInvoiceEmail)
          .findFirst();
    }

    public Optional<InvoiceEmailKooptianHistory> getInvoiceEmail(InvoiceEmailId id) {
      return withLock(() -> jdbi.withHandle(h -> getInvoiceEmail(h, id)));
    }

    public StripeCustomer setStripeCustomerIfAbsent(StripeCustomer customer) {
      return withLock(
          () ->
              jdbi.withHandle(
                  h -> {
                    Optional<StripeCustomer> customerFromDb = getStripeCustomer(h);
                    if (customerFromDb.isPresent()) {
                      return customerFromDb.get();
                    }
                    h.createUpdate(
                            """
UPDATE kooptian SET stripe_customer_id = :stripe_customer_id WHERE id = :kooptian_id
""")
                        .bind("stripe_customer_id", customer.id())
                        .bind("kooptian_id", kooptian.id())
                        .execute();
                    return customer;
                  }));
    }

    private Optional<StripeCustomer> getStripeCustomer(Handle h) {
      return h.registerRowMapper(
              StripeCustomer.class, ConstructorMapper.of(StripeCustomer.class, "stripe_customer_"))
          .createQuery(
              """
              SELECT stripe_customer_id FROM kooptian
                WHERE id = :kooptian_id AND stripe_customer_id IS NOT NULL
              """)
          .bind("kooptian_id", kooptian.id())
          .mapTo(StripeCustomer.class)
          .findOne();
    }

    @SuppressWarnings("BooleanParameter")
    public void setWaitlisted(Kooptian kooptian, boolean waitlisted) {
      withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createUpdate(
                              """
UPDATE kooptian SET waitlisted = :waitlisted WHERE id = :kooptian_id
""")
                          .bind("waitlisted", waitlisted)
                          .bind("kooptian_id", kooptian.id())
                          .execute()));
    }

    public void upsertCheckoutSession(StripeSignUp session) {
      checkArgument(session.kooptian().id().equals(kooptian.id()));
      useLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createUpdate(
                              """
INSERT INTO stripe_checkout_session (
kooptian_id, stripe_id, when_created, when_expired, checkout_url
) VALUES (:kooptian_id, :stripeId, :whenCreated, :whenExpired, :checkoutUrl)
ON CONFLICT (kooptian_id) DO UPDATE
SET stripe_id = :stripeId,
when_created = :whenCreated,
when_expired = :whenExpired,
checkout_url = :checkoutUrl
""")
                          .bindMethods(session)
                          .bind("kooptian_id", session.kooptian().id())
                          .execute()));
    }

    public Optional<StripeSignUp> getCheckoutSession() {
      return withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createQuery(
                              """
SELECT *, test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee FROM kooptian
INNER JOIN stripe_checkout_session
ON kooptian.id = stripe_checkout_session.kooptian_id
WHERE kooptian_id = :kooptian_id
""")
                          .bind("kooptian_id", kooptian.id())
                          .mapTo(StripeSignUp.class)
                          .findOne()));
    }

    public Optional<Kubscription> getSubscription() {
      return withLock(() -> jdbi.withHandle(this::getSubscription));
    }

    private Optional<Kubscription> getSubscription(Handle h) {
      return h.createQuery(
              """
SELECT *, test__username_of_kooptian_whose_vendor_data_to_clone as username_of_clonee FROM kooptian
INNER JOIN kooptian_subscription
ON kooptian.id = kooptian_subscription.kooptian_id
WHERE kooptian_id = :kooptian_id
""")
          .bind("kooptian_id", kooptian.id())
          .mapTo(Kubscription.class)
          .findOne();
    }

    public void cancelSubscription(boolean kooptianInitiated) {
      useLock(
          () ->
              jdbi.useHandle(
                  z ->
                      z.useTransaction(
                          h -> {
                            Optional<Kubscription> current = getSubscription(h);
                            if (current.isEmpty()) {
                              throw new IllegalStateException(
                                  "no subscription pending activation for %s".formatted(kooptian));
                            }
                            upsertSubscription(
                                KubscriptionBuilder.from(current.orElseThrow())
                                    .with()
                                    .tierActive(Optional.empty())
                                    .cancelledByKooptian(kooptianInitiated)
                                    .build());
                          })));
    }

    public void upsertSubscription(Kubscription subscription) {
      checkArgument(subscription.kooptian().id().equals(kooptian.id()));
      useLock(() -> jdbi.useHandle(h -> upsertSubscription(subscription, h)));
    }

    private void upsertSubscription(Kubscription subscription, Handle h) {
      h.createUpdate(
              """
INSERT INTO kooptian_subscription (
kooptian_id,
cancelled_by_kooptian,
tier_last_activated,
tier_preferred,
when_created,
when_last_paid,
when_payment_due,
tier_active,
last_stripe_subscription_item_id
) VALUES (
:kooptianId,
:cancelledByKooptian,
:tierLastActivated,
:tierPreferred,
:whenCreated,
:whenLastPaid,
:whenPaymentDue,
:tierActive,
:lastStripeSubscriptionItemId
)
ON CONFLICT (kooptian_id) DO UPDATE
SET
cancelled_by_kooptian = :cancelledByKooptian,
tier_last_activated = :tierLastActivated,
tier_preferred = :tierPreferred,
when_created = :whenCreated,
when_payment_due = :whenPaymentDue,
tier_active = :tierActive,
last_stripe_subscription_item_id = :lastStripeSubscriptionItemId
""")
          .bindMethods(subscription)
          .bind("kooptianId", subscription.kooptian().id())
          .execute();
    }

    public void activateSubscription(KubscriptionTier tier, String stripeSubscriptionId) {
      useLock(
          () ->
              jdbi.useHandle(
                  z ->
                      z.useTransaction(
                          h -> {
                            Optional<Kubscription> current = getSubscription(h);
                            if (current.isEmpty()) {
                              throw new IllegalStateException(
                                  "no subscription pending activation for %s".formatted(kooptian));
                            }
                            upsertSubscription(
                                KubscriptionBuilder.from(current.orElseThrow())
                                    .with()
                                    .tierLastActivated(Optional.of(tier))
                                    .tierActive(Optional.of(tier))
                                    .lastStripeSubscriptionItemId(Optional.of(stripeSubscriptionId))
                                    .build());
                          })));
    }

    /**
     * See {@link #getRealtiesActiveBetween(Instant, Optional)}. If {@code toInclusive} equals
     * {@link Instant#MAX}, it is treated as {@link Optional#empty}.
     */
    public ImmutableSet<UUID> getRealtiesActiveBetween(Instant fromInclusive, Instant toInclusive) {
      return getRealtiesActiveBetween(
          fromInclusive, Optional.of(toInclusive).filter(i -> !i.equals(Instant.MAX)));
    }

    /**
     * Returns a list of ids of the realties that were active at any period in the given date range.
     */
    public ImmutableSet<UUID> getRealtiesActiveBetween(
        Instant fromInclusive, Optional<Instant> toInclusive) {
      checkArgument(
          !fromInclusive.isAfter(toInclusive.orElse(Instant.MAX)),
          "fromInclusive must be before or the same as toInclusive, got from=%s and to=%s",
          fromInclusive,
          toInclusive);
      return withLock(
          () ->
              jdbi.withHandle(
                  x ->
                      x.inTransaction(
                          h -> {
                            // First find what was active going into the period.
                            ImmutableSet<UUID> headingIntoPeriod =
                                h.createQuery(
                                        """
SELECT id FROM realty_revision WHERE
  NOT disabled_by_vendor AND client_id IS NOT NULL
  AND (id, revision) IN (
  SELECT id, max(revision) FROM realty_revision WHERE revision_ts < :from GROUP BY id
) AND kooptian_id = :kooptian_id;
""")
                                    .bind("from", fromInclusive)
                                    .bind("to", toInclusive)
                                    .bind("kooptian_id", kooptian.id())
                                    .mapTo(UUID.class)
                                    .collect(toImmutableSet());

                            // Then find anything even momentarily active during the period.
                            ImmutableSet<UUID> activeDuringPeriod =
                                h.createQuery(
                                            """
SELECT id FROM realty_revision
  WHERE revision_ts >= :from
  %s
  AND kooptian_id = :kooptian_id
  AND NOT disabled_by_vendor AND client_id IS NOT NULL;
"""
                                            .formatted(
                                                toInclusive
                                                    .map((ignored) -> "AND revision_ts <= :to")
                                                    .orElse("")))
                                    .bind("from", fromInclusive)
                                    .bind("to", toInclusive)
                                    .bind("kooptian_id", kooptian.id())
                                    .mapTo(UUID.class)
                                    .collect(toImmutableSet());
                            return ImmutableSet.copyOf(
                                Sets.union(headingIntoPeriod, activeDuringPeriod));
                          })));
    }

    public void upsertBlobStorageUrls(BlobStorageUrls url) {
      logger.atInfo().log("storing blob URL: %s", url);
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.createUpdate(
                              """
INSERT INTO blob_upload_download_url (
  entity_id, kooptian_id, when_created, upload_url, download_url, file_name, when_expires
) VALUES (
  :entityId, :kooptianId, :whenCreated, :uploadUrl, :downloadUrl, :fileName, :whenExpires
) ON CONFLICT (kooptian_id, purpose) DO UPDATE SET
  when_created = :whenCreated,
  upload_url = :uploadUrl,
  download_url = :downloadUrl,
  file_name = :fileName,
  when_expires = :whenExpires
""")
                          .bindMethods(url)
                          .execute()));
    }
  }
}
