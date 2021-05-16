package com.kooptick.jooptick.ktdb;

import static com.google.common.base.Preconditions.checkArgument;
import static com.google.common.base.Preconditions.checkState;
import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.collect.ImmutableMap.toImmutableMap;
import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.annotations.VisibleForTesting;
import com.google.common.collect.ImmutableList;
import com.google.common.collect.ImmutableMap;
import com.google.common.collect.ImmutableSet;
import com.google.common.collect.Lists;
import com.google.common.collect.Maps;
import com.google.common.flogger.FluentLogger;
import com.google.gson.Gson;
import com.google.gson.JsonParser;
import com.kooptick.jooptick.entity.Booking;
import com.kooptick.jooptick.entity.Client;
import com.kooptick.jooptick.entity.Kooptian;
import com.kooptick.jooptick.entity.Realty;
import com.kooptick.jooptick.entity.StreetAddress;
import com.kooptick.jooptick.entity.TimeZoneLatLng;
import com.kooptick.jooptick.entity.Vendor;
import com.kooptick.jooptick.entity.hostfully.HostfullyBookingNormalized;
import com.kooptick.jooptick.entity.hostfully.HostfullyCredentials;
import com.kooptick.jooptick.entity.hostfully.HostfullyImportBlob;
import com.kooptick.jooptick.entity.hostfully.HostfullyLead;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadAndOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyLeadId;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrder;
import com.kooptick.jooptick.entity.hostfully.HostfullyOrderId;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwner;
import com.kooptick.jooptick.entity.hostfully.HostfullyOwnerId;
import com.kooptick.jooptick.entity.hostfully.HostfullyProperty;
import com.kooptick.jooptick.entity.hostfully.HostfullyPropertyId;
import com.kooptick.jooptick.entity.integration.ImportAttempt;
import com.kooptick.jooptick.entity.integration.ImportHistory;
import com.kooptick.jooptick.entity.integration.ImportSpec;
import com.kooptick.jooptick.entity.integration.ImportSpecAndState;
import com.kooptick.jooptick.entity.integration.ImportSpecId;
import com.kooptick.jooptick.entity.integration.ImportState;
import com.kooptick.jooptick.entity.integration.ImportStatus;
import com.kooptick.jooptick.entity.integration.ImportSuccess;
import com.kooptick.jooptick.flagz.JooptickFlagz;
import com.kooptick.jooptick.ktdb.FromDb.RealtyHostfully;
import com.worthworth.scaffold.common.App;
import com.worthworth.scaffold.common.alert.admin.entity.AlertKey;
import com.worthworth.scaffold.common.error.MichaelException;
import com.worthworth.scaffold.common.json.ImmutableJsonObject;
import com.worthworth.scaffold.common.json.Json;
import com.worthworth.scaffold.common.time.WallClock;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Supplier;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.generic.GenericType;
import org.jdbi.v3.core.result.RowView;
import org.jdbi.v3.core.statement.PreparedBatch;
import org.jdbi.v3.core.statement.Query;

@Singleton
public final class Ktdb {
  private static final FluentLogger logger = FluentLogger.forEnclosingClass();
  private final Jdbi jdbi;
  private final Gson gson;
  private final App app;
  private final WallClock clock;
  private final ConcurrentMap<Kooptian, ReentrantLock> lockByKooptian;

  @Inject
  Ktdb(Jdbi jdbi, Gson gson, App app, WallClock clock) {
    this.jdbi = jdbi;
    this.gson = gson;
    this.app = app;
    this.clock = clock;
    lockByKooptian = Maps.newConcurrentMap();
  }

  public interface UseWriteLock {
    void run(Consumer<DbOfKooptian> command);
  }

  public interface WithWriteLock {
    <T> T run(Function<DbOfKooptian, T> command);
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

  public boolean isImportInProgress(ImportSpec request) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY);
    return this.of(request.kooptian())
        .getImportStateHostfully(request.credentialsHostfully().orElseThrow())
        .map(ImportState::status)
        .orElse(ImportStatus.NOT_YET_STARTED)
        .equals(ImportStatus.IN_PROGRESS);
  }

  public ImmutableList<ImportAttempt> getImportAttempts() {
    return jdbi.withHandle(h -> getImportAttempts(h, Optional.empty()));
  }

  public Optional<ImportAttempt> getImportAttempt(ImportAttempt.RequestId id) {
    return jdbi.withHandle(h -> getImportAttempts(h, Optional.of(id))).stream().findAny();
  }

  private ImmutableList<ImportAttempt> getImportAttempts(
      Handle h, Optional<ImportAttempt.RequestId> id) {
    String sql =
        """
        SELECT r.id, when_requested, when_acknowledged, r.vendor_key, r.kooptian_id, deadline,
          needs_resurrection, username, role, ir.created_ts as target_created_ts,
          ir.id as target_id, irh.when_acknowledged_cumulative, ir.most_recent_attempt_ts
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
                    ? """
                  WHERE r.id = :id
                """
                    : ("""
                      WHERE r.vendor = 'hostfully'
                    """));
    Query query = h.createQuery(sql);
    return (id.isPresent() ? query.bind("id", id.get().value()) : query)
        .map(
            r -> {
              Kooptian kooptian =
                  new Kooptian(
                      r.getColumn("kooptian_id", UUID.class),
                      r.getColumn("username", String.class),
                      r.getColumn("role", String.class));
              HostfullyCredentials credentials =
                  new HostfullyCredentials(r.getColumn("vendor_key", String.class));
              return new ImportAttempt(
                  new ImportAttempt.Request(
                      new ImportAttempt.RequestId(r.getColumn("id", UUID.class)),
                      kooptian,
                      Vendor.HOSTFULLY,
                      Optional.of(credentials),
                      r.getColumn("requested_by_ignite", Boolean.class)
                          ? ImportAttempt.Origin.IGNITE
                          : ImportAttempt.Origin.KOOPTIAN),
                  new ImportAttempt.State(
                      r.getColumn("when_requested", Instant.class),
                      Optional.ofNullable(r.getColumn("when_acknowledged", Instant.class)),
                      Optional.ofNullable(r.getColumn("deadline", Instant.class))),
                  new ImportSpec(
                      new ImportSpecId(r.getColumn("target_id", UUID.class)),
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

  public ImmutableList<ImportSpecAndState> getImportsTerminatedBefore(Instant time) {
    return getImportsTerminatedBefore(time, false);
  }

  /** Same as {@link #getImportsTerminatedBefore} but omits the massive vendor blobs. */
  public ImmutableList<ImportSpecAndState> getLiteImportsTerminatedBefore(Instant time) {
    return getImportsTerminatedBefore(time, true);
  }

  private ImmutableList<ImportSpecAndState> getImportsTerminatedBefore(Instant time, boolean lite) {
    return jdbi
        .withHandle(
            h ->
                h
                    .createQuery(
                        """
                    SELECT
                      kooptian_id,
                      kooptian.username,
                      kooptian.role,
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
                    WHERE import_request.vendor = 'hostfully'
                      AND import_request.most_recent_terminated = TRUE
                      AND import_request.most_recent_attempt_ts < :time
                    ORDER BY import_request.created_ts DESC
                    """
                            .replace(
                                "vendor_import_state.blob::text",
                                lite ? "null" : "vendor_import_state.blob::text"))
                    .bind("time", time)
                    .map(this::toImportStateRow)
                    .stream()
                    .collect(toImmutableList()))
        .stream()
        .map(
            row ->
                new ImportSpecAndState(
                    new ImportSpec(
                        new ImportSpecId(row.requestId),
                        row.created,
                        new Kooptian(row.kooptianId, row.username, row.role),
                        Vendor.HOSTFULLY,
                        Optional.of(
                            new com.kooptick.jooptick.entity.hostfully.HostfullyCredentials(
                                row.credentials().apiKey()))),
                    row.state.withRerunReadiness(),
                    row.succeededEver))
        .collect(toImmutableList());
  }

  public ImmutableList<ImportSpecAndState> getUnderwayImports() {
    return jdbi.withHandle(this::getUnderwayImports);
  }

  private ImmutableList<ImportSpecAndState> getUnderwayImports(Handle h) {
    return h
        .createQuery(
            """
        SELECT
          kooptian_id,
          kooptian.username,
          kooptian.role,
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
        .map(this::toImportStateRow)
        .stream()
        .map(
            row ->
                new ImportSpecAndState(
                    new ImportSpec(
                        new ImportSpecId(row.requestId),
                        row.created,
                        new Kooptian(row.kooptianId, row.username, row.role),
                        Vendor.HOSTFULLY,
                        Optional.of(new HostfullyCredentials(row.credentials().apiKey()))),
                    row.state,
                    row.succeededEver))
        .collect(toImmutableList());
  }

  public ImmutableList<ImportSpecAndState> getUnstartedImports() {
    return jdbi
        .withHandle(
            h ->
                h
                    .createQuery(
                        """
                    SELECT
                      kooptian_id,
                      kooptian.username,
                      kooptian.role,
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
                    .map(this::toImportStateRow)
                    .stream()
                    .collect(toImmutableList()))
        .stream()
        .map(
            row ->
                new ImportSpecAndState(
                    new ImportSpec(
                        new ImportSpecId(row.requestId),
                        row.created,
                        new Kooptian(row.kooptianId, row.username, row.role),
                        Vendor.HOSTFULLY,
                        Optional.of(new HostfullyCredentials(row.credentials().apiKey()))),
                    row.state,
                    row.succeededEver))
        .collect(toImmutableList());
  }

  private ImportStateRow toImportStateRow(RowView row) {
    UUID requestId = row.getColumn("request_id", UUID.class);
    String role = row.getColumn("role", String.class);
    String username = row.getColumn("username", String.class);
    UUID kooptianId = row.getColumn("kooptian_id", UUID.class);
    Instant created = row.getColumn("created", Instant.class);
    HostfullyCredentials credentials =
        new HostfullyCredentials(row.getColumn("vendor_key", String.class));
    boolean everSucceeded =
        Optional.ofNullable(row.getColumn("ever_succeeded", Boolean.class)).orElse(false);
    Long version = row.getColumn("version", Long.class);
    Optional<Instant> lastFetchAttempted =
        Optional.ofNullable(row.getColumn("last_fetch_attempt_ts", Instant.class));
    Optional<Instant> lastImportAttempted =
        Optional.ofNullable(row.getColumn("last_import_attempt_ts", Instant.class));
    boolean lastImportSucceeded = row.getColumn("most_recent_succeeded", Boolean.class);
    boolean lastImportTerminated = row.getColumn("most_recent_terminated", Boolean.class);
    Instant lastUpdate = row.getColumn("last_update_ts", Instant.class);
    ImportStatus status =
        lastImportAttempted.isEmpty()
            ? ImportStatus.NOT_YET_STARTED
            : lastImportTerminated ? ImportStatus.TERMINATED : ImportStatus.IN_PROGRESS;
    ImportHistory history =
        gson.fromJson(row.getColumn("past_failures", String.class), ImportHistory.class);
    Optional<HostfullyImportBlob> blobFromHostfully =
        Optional.ofNullable(row.getColumn("hostfully_blob", String.class))
            .map(s -> gson.fromJson(s, HostfullyImportBlob.class));
    return new ImportStateRow(
        kooptianId,
        username,
        role,
        requestId,
        created,
        credentials,
        new ImportState(
            new ImportSpecId(requestId),
            version,
            Vendor.HOSTFULLY,
            credentials.apiKey(),
            status,
            history,
            lastImportSucceeded ? ImportSuccess.SUCCESS : ImportSuccess.NON_SUCCESS,
            blobFromHostfully,
            lastFetchAttempted,
            lastImportAttempted,
            lastUpdate),
        everSucceeded);
  }

  private Boolean didVendorStateChange(ImportState state, Optional<ImportState> oldState) {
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

  public Optional<Kooptian> findKooptian(String username) {
    return jdbi.withHandle(
        h ->
            h
                .createQuery("SELECT id, username, role FROM kooptian WHERE username = :username")
                .bind("username", username)
                .map(
                    (r, k) ->
                        new Kooptian(
                            r.getObject("id", UUID.class),
                            r.getObject("username", String.class),
                            r.getObject("role", String.class)))
                .stream()
                .findFirst());
  }

  public WithAdmin admin() {
    checkState(app == App.CLI_TOOL, "cannot run admin ktdb commands except from the command-line");
    return new WithAdmin();
  }

  public DbOfKooptian of(Kooptian kooptian) {
    return new DbOfKooptian(kooptian);
  }

  public class WithAdmin {
    public void destroyRequestIfPresent(ImportSpec request) {
      jdbi.useHandle(
          z ->
              z.useTransaction(
                  ht -> {
                    ht.createUpdate(
                            """
DELETE FROM vendor_import_state_blob_revision WHERE vendor = :vendor AND vendor_key = :vendor_key
""")
                        .bind("vendor", request.vendor())
                        .bind("vendor_key", request.credentialsHostfully().orElseThrow().apiKey())
                        .execute();
                    ht.createUpdate(
                            """
DELETE FROM vendor_import_state WHERE vendor = :vendor AND vendor_key = :vendor_key
""")
                        .bind("vendor", request.vendor())
                        .bind("vendor_key", request.credentialsHostfully().orElseThrow().apiKey())
                        .execute();
                    ht.createUpdate("DELETE FROM import_request WHERE id = :id")
                        .bind("id", request.id().value())
                        .execute();
                  }));
    }

    public void createRequest(ImportSpec request) {
      jdbi.useHandle(
          h ->
              h.createUpdate(
                      """
INSERT INTO import_request (id, vendor, vendor_key, kooptian_id)
VALUES (:id, :vendor, :vendor_key, :kooptian_id)
""")
                  .bind("id", request.id().value())
                  .bind("vendor", request.vendor().toString().toLowerCase())
                  .bind("vendor_key", request.credentialsHostfully().orElseThrow().apiKey())
                  .bind("kooptian_id", request.kooptian().id())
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

    <T> T withLock(Supplier<T> supplier) {
      ReentrantLock lock = lockByKooptian.computeIfAbsent(kooptian, (k) -> new ReentrantLock(true));
      lock.lock();
      try {
        return supplier.get();
      } finally {
        lock.unlock();
      }
    }

    public Optional<ImportState> getImportStateHostfully(HostfullyCredentials credentials) {
      return withLock(
          () -> getImportRequestHostfully(credentials).flatMap(Ktdb.this::getImportState));
    }

    public Optional<ImportAttempt> getImportAttempt(ImportAttempt.Request request) {
      return withLock(() -> Ktdb.this.getImportAttempt(request.requestId()));
    }

    public void updateImport(ImportState newState) {
      useLock(
          () -> {
            logger.atInfo().log(
                "import state update (history and blob omitted): %s",
                newState.withoutFailures().withoutBlobFromHostfully());
            jdbi.useHandle(
                z ->
                    z.useTransaction(
                        ht -> {
                          Optional<ImportStateRow> oldState =
                              getImportState(ht, newState.requestId());
                          oldState.ifPresent(
                              existing -> {
                                if (existing.state.version() > newState.version()) {
                                  throw new MichaelException(
                                      new AlertKey("tried to decrement import state version"),
                                      "existing: %s, attempted: %s".formatted(existing, newState));
                                }
                              });
                          boolean didVendorStateChange =
                              didVendorStateChange(newState, oldState.map(ImportStateRow::state));
                          newState
                              .blobFromHostfully()
                              .ifPresent(
                                  b -> {
                                    try {
                                      gson.toJson(b);
                                    } catch (Exception e) {
                                      logger.atSevere().withCause(e).log(
                                          "could not serialize %s", b);
                                    }
                                  });
                          boolean succeeded = newState.successness() == ImportSuccess.SUCCESS;
                          if (didVendorStateChange || succeeded) {
                            // if we succeeded, we at least want to update the attempt timestamp.
                            Instant mostRecentAttempt =
                                didVendorStateChange
                                    ? clock.rightNow()
                                    : newState.lastVendorFetch().orElse(clock.rightNow());
                            ht.createUpdate(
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
                                .bind("terminated", newState.status() == ImportStatus.TERMINATED)
                                .bind("succeeded", succeeded)
                                .bind("most_recent_attempt_ts", mostRecentAttempt)
                                .execute();
                          } else {
                            logger.atInfo().atMostEvery(15, TimeUnit.MINUTES).log(
                                "not recording vendor data because blob and status didn't change:"
                                    + " %s",
                                newState.requestId());
                          }
                          ht.createUpdate(
                                  """
  UPDATE import_request
  SET most_recent_attempt_ts = :now,
      most_recent_terminated = :terminated,
      most_recent_succeeded = :succeeded,
      most_recent_summary = :summary::jsonb,
      past_failures = :past_failures::jsonb,
      version = :version,
      ever_succeeded = ever_succeeded or :succeeded
  WHERE id = :request_id
  """)
                              .bind("request_id", newState.requestId().value())
                              .bind("now", clock.rightNow())
                              .bind("terminated", newState.status() == ImportStatus.TERMINATED)
                              .bind("succeeded", succeeded)
                              .bind("summary", gson.toJson(newState.hostfullySummary()))
                              .bind("past_failures", gson.toJson(newState.history()))
                              .bind("version", newState.version())
                              .execute();
                        }));
          });
    }

    /**
     * Performs the given update, changing the refresh's state in the database from {@link
     * ImportAttempt.Update#from()} to {@link ImportAttempt.Update#to()}. Only succeeds if the
     * update's {@link ImportAttempt.Update#from()} state still matches what's in the database.
     * Otherwise, throws a {@link StateOutOfDateException}.
     *
     * @return the updated attempt
     */
    public ImportAttempt updateAttemptState(ImportAttempt.Update update)
        throws StateOutOfDateException {
      // this is because I don't have a good overview of how the various updates interact.
      // it simplifies the reasoning if we know that only Jooptick Ignite (and, in a limited way,
      // the frontend) is doing updates to the import attempt state.
      checkState(JooptickFlagz.IGNITE.get(), "can only update attempts from Jooptick Ignite");
      checkArgument(update.from().request().kooptian().equals(kooptian));
      return withLock(
          () ->
              jdbi.withHandle(
                  z ->
                      z.inTransaction(
                          h -> {
                            ImportAttempt asInDb =
                                getImportAttempt(update.from().request()).orElseThrow();
                            if (!asInDb.state().equals(update.from().state())) {
                              logger.atSevere().log(
                                  "will not update refresh state because in-mem state is stale, id:"
                                      + " %s",
                                  update.from().request().requestId());
                              logger.atSevere().log("stale state of %s: %s", update.from().state());
                              logger.atSevere().log("fresh state of %s: %s", asInDb.state());
                              // TODO JooptickIgnite iter
                              //   add unit test: sequence of updates confirming this doesn't happen
                              // it is a bug if this exception ever gets thrown, not something to
                              // code for.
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
                            if (update.to().didSucceed()
                                || update.to().rejectionRemark().isPresent()) {
                              h.createUpdate(
                                      """
UPDATE import_request SET
most_recent_terminated = :when_terminated,
most_recent_succeeded = :did_succeed,
most_recent_summary = :rejection_remark
WHERE vendor_key = :vendor_key
""")
                                  .bind("when_terminated", update.to().whenEnded())
                                  .bind("did_succeed", update.to().didSucceed())
                                  .bind("rejection_remark", update.to().rejectionRemark())
                                  .execute();
                            }
                            h.createUpdate(
                                    """
INSERT INTO import_refresh_history (kooptian_id, vendor, vendor_key, when_acknowledged_cumulative)
VALUES (:kooptian_id, 'hostfully', :vendor_key, :acks)
ON CONFLICT (vendor, vendor_key, kooptian_id) DO UPDATE SET when_acknowledged_cumulative = :acks
""")
                                .bind("kooptian_id", update.from().request().kooptian().id())
                                .bind(
                                    "vendor_key",
                                    update
                                        .from()
                                        .request()
                                        .credentialsHostfully()
                                        .orElseThrow()
                                        .apiKey())
                                .bindArray(
                                    "acks",
                                    Long.class,
                                    update.getAckHistory(Duration.ofDays(3)).stream()
                                        .map(Instant::toEpochMilli)
                                        .collect(toImmutableList()))
                                .execute();
                            return getImportAttempts(
                                    h, Optional.of(update.from().request().requestId()))
                                .stream()
                                .findAny()
                                .orElseThrow();
                          })));
    }

    public Optional<ImportSpec> getImportRequestHostfully(HostfullyCredentials credentials) {
      return withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createQuery(
                              """
SELECT id, created_ts FROM import_request WHERE vendor = 'hostfully' AND vendor_key=:vendor_key
""")
                          .bind("vendor_key", credentials.apiKey())
                          .map(
                              r ->
                                  new ImportSpec(
                                      new ImportSpecId(r.getColumn("id", UUID.class)),
                                      r.getColumn("created_ts", Instant.class),
                                      kooptian,
                                      Vendor.HOSTFULLY,
                                      Optional.of(credentials)))
                          .findOne()));
    }

    public void upsertClients(ImmutableMap<HostfullyOwner, Client> clientByOwner) {
      logger.atInfo().log("upserting %s clients for %s", clientByOwner.size(), kooptian);
      useLock(
          () ->
              jdbi.useHandle(
                  z ->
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
  c.management_rate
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
                                                                "management_rate",
                                                                BigDecimal.class))))
                                            .stream()
                                            .findFirst();
                                    if (existing.isPresent() && existing.get().equals(client)) {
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
ON CONFLICT (id) DO UPDATE SET management_rate = :management_rate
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
                                  }))));
    }

    public void upsertRealties(ImmutableMap<HostfullyProperty, Realty> realtyByProperty) {
      logger.atInfo().log("upserting %s realties for %s", realtyByProperty.size(), kooptian);
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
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
                                            && !existing
                                                .blob()
                                                .equals(property.blob().orElseThrow());
                                      })
                                  .forEach(
                                      property ->
                                          propertyUpdateBatch
                                              .bind("hostfully_id", property.id().value())
                                              .bind(
                                                  "blob", property.blob().orElseThrow().toString())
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
                              realtyByProperty.entrySet().stream()
                                  .filter(
                                      e -> existingRealtyByPropertyId.containsKey(e.getKey().id()))
                                  .filter(
                                      e -> {
                                        HostfullyProperty property = e.getKey();
                                        Realty realty = e.getValue();
                                        return wasRealtyChanged(
                                            existingRealtyByPropertyId.get(property.id()), realty);
                                      })
                                  .forEach(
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
                          })));
    }

    private boolean wasRealtyChanged(RealtyHostfully oldRealty, Realty newRealty) {
      return (!oldRealty.realty().client().equals(newRealty.client()))
          || !oldRealty.realty().name().equals(newRealty.name())
          || oldRealty.realty().timeZoneId().isEmpty() && newRealty.timeZoneId().isPresent()
          || oldRealty.realty().disabledByVendor() != newRealty.disabledByVendor();
    }

    public void upsertBookings(
        Realty realty, ImmutableMap<HostfullyLeadAndOrder, Booking> bookingByLeadAndOrder) {
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.useTransaction(
                          t -> {
                            ImmutableMap<HostfullyLeadId, FromDb.BookingHostfully>
                                existingBookingByLeadId =
                                    getBookingsHostfully(h, realty).stream()
                                        .collect(toImmutableMap(e -> e.lead().id(), e -> e));
                            ImmutableMap<HostfullyLeadId, FromDb.BookingHostfully>
                                newBookingByLeadId =
                                    bookingByLeadAndOrder.entrySet().stream()
                                        .map(
                                            e ->
                                                new FromDb.BookingHostfully(
                                                    e.getValue(),
                                                    e.getKey().lead(),
                                                    e.getKey().order()))
                                        .filter(
                                            newBooking -> {
                                              FromDb.BookingHostfully oldBooking =
                                                  existingBookingByLeadId.get(
                                                      newBooking.lead().id());
                                              return oldBooking == null
                                                  || isBookingChanged(oldBooking, newBooking);
                                            })
                                        .collect(toImmutableMap(e -> e.lead().id(), e -> e));
                            logger.atInfo().log(
                                "applying %s/%s booking updates to realty %s for %s",
                                newBookingByLeadId.size(),
                                bookingByLeadAndOrder.size(),
                                realty.id(),
                                kooptian);

                            {
                              PreparedBatch leadBatch =
                                  t.prepareBatch(
                                      """
                    INSERT INTO hostfully_booking_lead (hostfully_id, blob)
                    VALUES (:hostfully_id, :blob::jsonb)
                    ON CONFLICT (hostfully_id) DO UPDATE SET blob = :blob::jsonb;
                    """);
                              newBookingByLeadId.entrySet().stream()
                                  .filter(
                                      e -> {
                                        Optional<FromDb.BookingHostfully> oldBooking =
                                            Optional.ofNullable(
                                                existingBookingByLeadId.get(e.getKey()));
                                        FromDb.BookingHostfully newBooking = e.getValue();
                                        if (oldBooking.isEmpty()) {
                                          return true;
                                        }
                                        return leadsDiffer(oldBooking, newBooking);
                                      })
                                  .forEach(
                                      e ->
                                          leadBatch
                                              .bind(
                                                  "hostfully_id", e.getValue().lead().id().value())
                                              .bind("blob", e.getValue().lead().blob().toString())
                                              .add());
                              leadBatch.execute();
                            }
                            {
                              PreparedBatch orderBatch =
                                  t.prepareBatch(
                                      """
INSERT INTO hostfully_booking_order (hostfully_id, blob, hostfully_lead_id)
VALUES (:hostfully_id, :blob::jsonb, :hostfully_lead_id)
ON CONFLICT (hostfully_lead_id) WHERE hostfully_id IS NULL DO UPDATE SET blob = :blob::jsonb;
                      """);
                              newBookingByLeadId.entrySet().stream()
                                  .filter(
                                      e -> {
                                        if (e.getValue().order().isEmpty()) {
                                          return false;
                                        }
                                        Optional<FromDb.BookingHostfully> oldOrder =
                                            Optional.ofNullable(
                                                existingBookingByLeadId.get(e.getKey()));
                                        return didOrderChange(
                                            oldOrder,
                                            new HostfullyLeadAndOrder(
                                                e.getValue().lead(), e.getValue().order()));
                                      })
                                  .forEach(
                                      e -> {
                                        HostfullyOrder order = e.getValue().order().orElseThrow();
                                        Optional<HostfullyOrderId> orderId = order.orderId();
                                        orderBatch
                                            .bind("hostfully_id", orderId.map(HostfullyOrderId::id))
                                            .bind("blob", order.blob().toString())
                                            .bind(
                                                "hostfully_lead_id",
                                                e.getValue().lead().id().value())
                                            .add();
                                      });
                              try {
                                orderBatch.execute();
                              } catch (Exception e) {
                                logger.atSevere().withCause(e).log("failed to update order batch");
                              }
                            }
                            {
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
  named_fees,
  status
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
  :named_fees::jsonb,
  :status
)
ON CONFLICT (realty_id, hostfully_lead_id) DO UPDATE SET
  start_ts = :start_ts,
  end_ts = :end_ts,
  hostfully_order_id = coalesce(booking.hostfully_order_id, :hostfully_order_id),
  guest_first_name = :guest_first_name,
  guest_last_name = :guest_last_name,
  revenue_cents = :revenue_cents,
  named_fees = :named_fees::jsonb,
  status = :status
;
""");
                              newBookingByLeadId.forEach(
                                  (key, value) -> {
                                    Booking booking = value.booking();
                                    HostfullyBookingNormalized normalized =
                                        normalizedBooking(value);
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
                                                .flatMap(
                                                    o -> o.orderId().map(HostfullyOrderId::value))
                                                .orElse(null))
                                        .bind("guest_first_name", normalized.guest().firstName())
                                        .bind("guest_last_name", normalized.guest().lastName())
                                        .bind(
                                            "revenue_cents",
                                            normalized.guestPaymentCentsImaginary())
                                        .bind(
                                            "named_fees",
                                            gson.toJson(Lists.newArrayList(normalized.fees())))
                                        .bind("status", normalized.status())
                                        .add();
                                  });
                              bookingBatch.execute();
                            }
                          })));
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

    private Boolean leadsDiffer(
        Optional<FromDb.BookingHostfully> existing, FromDb.BookingHostfully current) {
      return existing.map(e -> !(e.lead().blob()).equals((current.lead().blob()))).orElse(true);
    }

    public ImmutableMap<HostfullyOwner, Client> getClientsHostfully() {
      return withLock(
          () ->
              jdbi.withHandle(
                  h ->
                      h.createQuery(
                              """
SELECT id, hc.hostfully_id, first_name, last_name, email, mailing_address, phone_number, management_rate, blob::text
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
                                          Optional.ofNullable(r.getBigDecimal("management_rate"))),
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

    @VisibleForTesting
    Optional<FromDb.BookingHostfully> getBookingHostfully(HostfullyLeadId leadId) {
      return jdbi.withHandle(h -> getBookingHostfully(h, leadId));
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
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob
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

    private ImmutableList<FromDb.BookingHostfully> getBookingsHostfully(Handle h, Realty realty) {
      return h
          .createQuery(
              """
SELECT b.id AS id,
  start_ts,
  end_ts,
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob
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

    private FromDb.BookingHostfully getBookingHostfully(ResultSet row)
        throws java.sql.SQLException {
      UUID id = row.getObject("id", UUID.class);
      Instant start = row.getTimestamp("start_ts").toInstant();
      Instant end = row.getTimestamp("end_ts").toInstant();
      Optional<HostfullyOrder> order =
          Optional.ofNullable(row.getObject("order_blob", String.class))
              .map(o -> new HostfullyOrder(JsonParser.parseString(o).getAsJsonObject()));
      HostfullyLead lead =
          new HostfullyLead(
              JsonParser.parseString(row.getObject("lead_blob", String.class)).getAsJsonObject());
      return new FromDb.BookingHostfully(new Booking(id, start, end), lead, order);
    }

    private Optional<FromDb.BookingHostfully> getBookingHostfully(
        Handle h, HostfullyLeadId leadId) {
      return h
          .createQuery(
              """
SELECT b.id AS id,
  start_ts,
  end_ts,
  o.hostfully_id as order_id,
  o.blob::text AS order_blob,
  l.hostfully_id as lead_id,
  l.blob::text AS lead_blob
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

    private Optional<Client> getClient(Handle h, UUID clientId) {
      return h.createQuery(
              """
SELECT id, kooptian_id, first_name, last_name, email, mailing_address, phone_number, management_rate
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
                      Optional.ofNullable(r.getBigDecimal("management_rate"))))
          .findOne();
    }

    public Optional<RealtyHostfully> getRealtyHostfully(HostfullyPropertyId id) {
      return withLock(() -> jdbi.withHandle(h -> getRealtyHostfully(h, id)));
    }

    public Optional<HostfullyImportBlob> getHostfullyBlob(ImportSpec request) {
      return withLock(
          () ->
              jdbi.withHandle(h -> getImportState(h, request.id()))
                  .flatMap(i -> i.state().blobFromHostfully()));
    }

    public boolean insertAttemptRequestIfAbsent(ImportAttempt.Request r) {
      checkArgument(r.kooptian().equals(this.kooptian));
      return withLock(
          () ->
              jdbi.withHandle(
                  handle ->
                      handle.inTransaction(
                          h -> {
                            ImmutableSet<Optional<HostfullyCredentials>> unfinished =
                                getUnderwayImports(h).stream()
                                    .map(i -> i.request().credentialsHostfully())
                                    .collect(toImmutableSet());
                            if (unfinished.contains(r.credentialsHostfully())) {
                              logger.atWarning().log(
                                  "not inserting refresh request %s because an import is already in"
                                      + " progress for the requested API key",
                                  r.requestId());
                              return false;
                            }
                            int modified =
                                h.createUpdate(
                                        """
                                    INSERT INTO import_refresh_request (
                                      id, vendor, vendor_key, kooptian_id, requested_by_ignite
                                    )
                                    VALUES (:id, :vendor, :vendor_key, :kooptian_id, :requested_by_ignite)
                                    ON CONFLICT (vendor, vendor_key, kooptian_id) DO NOTHING
                                    """)
                                    .bind("id", r.requestId().id())
                                    .bind("vendor", r.vendor().toString().toLowerCase())
                                    .bind(
                                        "vendor_key",
                                        r.credentialsHostfully().orElseThrow().apiKey())
                                    .bind("kooptian_id", r.kooptian().id())
                                    .bind(
                                        "requested_by_ignite",
                                        r.origin() == ImportAttempt.Origin.IGNITE)
                                    .execute();
                            return modified > 0;
                          })));
    }

    public void deleteAttemptIfPresent(ImportAttempt attempt) {
      checkArgument(attempt.request().kooptian().equals(kooptian));
      useLock(
          () ->
              jdbi.useHandle(
                  h ->
                      h.createUpdate("""
DELETE FROM import_refresh_request WHERE id = :id
""")
                          .bind("id", attempt.request().requestId().id())));
    }
  }

  public Optional<ImportState> getImportState(ImportSpec request) {
    return jdbi.withHandle(h -> getImportState(h, request.id())).map(ImportStateRow::state);
  }

  public Optional<ImportState> getImportState(ImportAttempt.Request request) {
    checkArgument(request.vendor() == Vendor.HOSTFULLY, "only Hostfully is supported");
    return jdbi.withHandle(
            h -> getImportStateByVendorKey(h, request.credentialsHostfully().orElseThrow()))
        .map(ImportStateRow::state);
  }

  private Optional<ImportStateRow> getImportStateByVendorKey(
      Handle h, HostfullyCredentials credentials) {
    return h.createQuery(
            """

        SELECT
          kooptian_id,
          kooptian.username,
          kooptian.role,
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
        WHERE import_request.vendor_key = :vendor_key
        """)
        .bind("vendor_key", credentials.apiKey())
        .map(this::toImportStateRow)
        .findOne();
  }

  private Optional<ImportStateRow> getImportState(Handle h, ImportSpecId requestId) {
    return h.createQuery(
            """

            SELECT
              kooptian_id,
              kooptian.username,
              kooptian.role,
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
        .map(this::toImportStateRow)
        .findOne();
  }

  private static boolean isBookingChanged(
      FromDb.BookingHostfully existing, FromDb.BookingHostfully currentWithOrWithoutOrder) {
    FromDb.BookingHostfully current;
    if (existing.order().isPresent() && currentWithOrWithoutOrder.order().isEmpty()) {
      // This happens because Hostfully doesn't return orders for cancelled bookings when you make a
      // call to api.hostfully.com/v2/orders?propertyUid=<propertyUid>. Kooptians will have to edit
      // cancellations manually for now anyway, so it's probably ok for the time being not to
      // refresh each order booking by booking, which would eat up all the API rate limit.
      current =
          new FromDb.BookingHostfully(
              currentWithOrWithoutOrder.booking(),
              currentWithOrWithoutOrder.lead(),
              existing.order());
    } else {
      current = currentWithOrWithoutOrder;
    }
    HostfullyBookingNormalized normalizedExisting = normalizedBooking(existing);
    HostfullyBookingNormalized normalizedCurrent = normalizedBooking(current);
    boolean isChanged = !normalizedExisting.equals(normalizedCurrent);
    if (!isChanged && !existing.order().equals(current.order())) {
      logger.atInfo().atMostEvery(15, TimeUnit.SECONDS).log(
          "change in booking's order blob had no impact on booking; had %s, now %s",
          existing.order().map(HostfullyOrder::blob), current.order().map(HostfullyOrder::blob));
    }
    if (existing
        .lead()
        .id()
        .value()
        .equals(UUID.fromString("08db028f-5112-462c-ab63-ec5de04bcb58"))) {
      logger.atInfo().log(
          "debugging lead %s: isChanged: %s, normalized existing and current: %s, %s",
          isChanged, normalizedExisting, normalizedCurrent);
    }
    return isChanged;
  }

  private static HostfullyBookingNormalized normalizedBooking(FromDb.BookingHostfully booking) {
    return new HostfullyLeadAndOrder(booking.lead(), booking.order()).normalized();
  }

  private record ClientWithHostfullyOwner(Client client, HostfullyOwner owner) {}

  private record ImportStateRow(
      UUID kooptianId,
      String username,
      String role,
      UUID requestId,
      Instant created,
      HostfullyCredentials credentials,
      ImportState state,
      boolean succeededEver) {}
}
