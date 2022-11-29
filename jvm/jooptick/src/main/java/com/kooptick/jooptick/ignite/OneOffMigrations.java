package com.kooptick.jooptick.ignite;

import static com.google.common.collect.ImmutableList.toImmutableList;
import static com.google.common.flogger.FluentLogger.forEnclosingClass;

import com.google.common.collect.ImmutableList;
import com.google.common.flogger.FluentLogger;
import com.loopathena.scaffold.bootstrap.Modules;
import com.loopathena.scaffold.common.App;
import com.loopathena.scaffold.common.Env;
import com.loopathena.scaffold.common.init.Init;
import java.util.UUID;
import javax.inject.Inject;
import javax.inject.Singleton;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;

@SuppressWarnings("SameParameterValue")
@Singleton
final class OneOffMigrations {
  public static final String MIGRATION_MISSING_REVENUE_CENTS = "weirdly_missing_revenue_cents";
  private static final FluentLogger logger = forEnclosingClass();
  private final Jdbi jdbi;

  @Inject
  OneOffMigrations(Jdbi jdbi) {
    this.jdbi = jdbi;
  }

  public void run() {
    insertTheRevenueCentsWeirdlyMissing();
  }

  private void insertTheRevenueCentsWeirdlyMissing() {
    record BookingIdRevenue(UUID id, long revenue) {}
    jdbi.useHandle(
        h ->
            h.useTransaction(
                t -> {
                  if (isMigrationDone(t, MIGRATION_MISSING_REVENUE_CENTS)) {
                    return;
                  }
                  logger.atInfo().log("running migration insert weirdly missing revenue cents");
                  ImmutableList<BookingIdRevenue> toModify =
                      t.createQuery(
                              """
select id, (translate(blob->>'total', ',.', ''))::integer as total, start_ts from booking b
inner join hostfully_booking_order o on b.hostfully_order_id = o.hostfully_id
where revenue_cents is null and start_ts > now()::date - 40 order by start_ts desc;
""")
                          .map(
                              r ->
                                  new BookingIdRevenue(
                                      r.getColumn("id", UUID.class),
                                      r.getColumn("total", Long.class)))
                          .collect(toImmutableList());
                  toModify.forEach(
                      b -> {
                        logger.atInfo().log(
                            "updating revenue for booking %s to %s", b.id, b.revenue);
                        t.createUpdate(
                                """
UPDATE booking SET revenue_cents = :revenue_cents WHERE id = :id
""")
                            .bind("id", b.id)
                            .bind("revenue_cents", b.revenue)
                            .execute();
                      });
                  markMigrationAsDone(t, MIGRATION_MISSING_REVENUE_CENTS);
                }));
  }

  private void markMigrationAsDone(Handle t, String migrationName) {
    t.createUpdate(
            """
INSERT INTO one_time_migration (migration_name, comment) VALUES (
:migration,
'fix to breaking change to how I convert Optional values to and from JSON; updates the vendor_blob'
);
""")
        .bind("migration", migrationName)
        .execute();
  }

  private boolean isMigrationDone(Handle h, String migrationName) {
    return h.createQuery(
                """
SELECT COUNT(*) FROM one_time_migration WHERE migration_name = :migration
""")
            .bind("migration", migrationName)
            .mapTo(Long.class)
            .findOne()
            .orElseThrow()
        >= 1;
  }

  public static void main(String[] args) {
    Init.init(args);
    Modules.injector(Env.TEST, App.CLI_TOOL).getInstance(OneOffMigrations.class).run();
  }
}
