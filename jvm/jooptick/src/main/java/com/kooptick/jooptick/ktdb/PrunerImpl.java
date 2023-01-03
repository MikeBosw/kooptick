package com.kooptick.jooptick.ktdb;

import static com.google.common.collect.ImmutableSet.toImmutableSet;

import com.google.common.collect.ImmutableSet;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;

interface PrunerImpl extends Pruner {
  Jdbi jdbi();

  default <T> T inTransaction(Function<Handle, T> cmd) {
    return jdbi().withHandle(h -> h.inTransaction(cmd::apply));
  }

  default Prune pruneBookings(int maxRowsToDelete) {
    return inTransaction(
        h -> {
          int pruned =
              h.createUpdate(
                      """
WITH to_delete AS (
WITH booking_revisions_in_use AS (
SELECT br.id, br.revision
FROM invoice_booking_revision ibr
     INNER JOIN booking_revision br
                on br.revision = ibr.booking_revision and br.id = ibr.booking_id
),
 booking_revisions_latest AS (
   SELECT br.id, max(br.revision)
   FROM booking_revision br
   GROUP BY id
   )
SELECT id, revision
FROM booking_revision
WHERE (id, revision) NOT IN (
SELECT *
FROM booking_revisions_in_use
)
AND (id, revision) NOT IN (
SELECT *
FROM booking_revisions_latest
)
AND revision_ts < (select now() - interval '2 month')
)
DELETE
FROM booking_revision
WHERE (id, revision) IN (
  SELECT DISTINCT id, revision
  FROM to_delete
  LIMIT :limit
);
""")
                  .bind("limit", maxRowsToDelete)
                  .execute();
          Long remaining =
              h.createQuery(
                      """
          WITH to_delete AS (
            WITH booking_revisions_in_use AS (
              SELECT br.id, br.revision
              FROM invoice_booking_revision ibr
                     INNER JOIN booking_revision br
                                on br.revision = ibr.booking_revision and br.id = ibr.booking_id
              ),
                 booking_revisions_latest AS (
                   SELECT br.id, max(br.revision)
                   FROM booking_revision br
                   GROUP BY id
                   )
            SELECT id, revision
            FROM booking_revision
            WHERE (id, revision) NOT IN (
              SELECT *
              FROM booking_revisions_in_use
              )
              AND (id, revision) NOT IN (
              SELECT *
              FROM booking_revisions_latest
              )
            AND revision_ts < (select now() - interval '2 month')
            )
          SELECT DISTINCT COUNT(*) FROM to_delete
          """)
                  .mapTo(Long.class)
                  .findOne()
                  .orElseThrow();
          return new Prune(pruned, remaining);
        });
  }

  @Override
  default Prune pruneHostfullyBookingOrders(int maxRowsToDelete) {
    return inTransaction(
        h -> {
          ImmutableSet<Prune.Revision> toDelete =
              h
                  .createQuery(
                      """
-- We want to delete everything that is (1) not in use and (2) not the latest version.
-- discovery: LEFT JOIN (an outer join) gets Postgres to use indexing, INNER JOIN does not.
-- rewrite the following to use [LEFT JOIN + filtering out of nulls] to imitate INNER JOIN,
-- or else figure out what hints would lead Postgres to better estimate the costs.
SELECT orders.hostfully_lead_id, orders.revision
FROM hostfully_booking_order_revision orders
LEFT JOIN booking_revision br
  ON orders.revision = br.hostfully_order_revision
  AND orders.hostfully_lead_id = br.hostfully_lead_id
WHERE br.hostfully_lead_id IS NULL  -- this indicates that the lead is not referenced
AND orders.revision_ts < (select now() - interval '2 month')
EXCEPT
SELECT orders.hostfully_lead_id, max(orders.revision)
FROM hostfully_booking_order_revision orders
GROUP BY hostfully_lead_id
                      """)
                  .map(
                      r ->
                          new Prune.Revision(
                              r.getColumn("hostfully_lead_id", UUID.class),
                              r.getColumn("revision", Long.class)))
                  .stream()
                  .collect(toImmutableSet());
          int pruned;
          if (toDelete.size() == 0) {
            pruned = 0;
          } else {
            String deletionSql =
                """
                DELETE
                FROM hostfully_booking_order_revision
                WHERE (hostfully_lead_id, revision) IN (
                  %s
                );
                """
                    .formatted(
                        toDelete.stream()
                            .limit(maxRowsToDelete)
                            .map(r -> "('%s', %s)".formatted(r.id(), r.revision()))
                            .collect(Collectors.joining(",\n")));
            pruned = h.createUpdate(deletionSql).execute();
          }
          return new Prune(pruned, toDelete.size() - pruned);
        });
  }

  @Override
  default Prune pruneHostfullyBookingLeads(int maxRowsToDelete) {
    return inTransaction(
        h -> {
          ImmutableSet<Prune.Revision> toDelete =
              h
                  .createQuery(
                      """
-- We want to delete everything that is (1) not in use and (2) not the latest version.
SELECT leads.hostfully_id, leads.revision
FROM hostfully_booking_lead_revision leads
LEFT JOIN booking_revision br
  ON leads.revision = br.hostfully_lead_revision
  AND leads.hostfully_id = br.hostfully_lead_id
WHERE br.hostfully_lead_id IS NULL
AND leads.revision_ts < (select now() - interval '2 month')
EXCEPT
SELECT leads.hostfully_id, max(leads.revision)
FROM hostfully_booking_lead_revision leads
GROUP BY hostfully_id
""")
                  .map(
                      r ->
                          new Prune.Revision(
                              r.getColumn("hostfully_id", UUID.class),
                              r.getColumn("revision", Long.class)))
                  .stream()
                  .collect(toImmutableSet());
          int pruned;
          if (toDelete.size() == 0) {
            pruned = 0;
          } else {
            String deletionSql =
                """
DELETE FROM hostfully_booking_lead_revision WHERE (hostfully_id, revision) IN (%s);
"""
                    .formatted(
                        toDelete.stream()
                            .limit(maxRowsToDelete)
                            .map(r -> "('%s', %s)".formatted(r.id(), r.revision()))
                            .collect(Collectors.joining(",\n")));
            pruned = h.createUpdate(deletionSql).execute();
          }
          return new Prune(pruned, toDelete.size() - pruned);
        });
  }
}
