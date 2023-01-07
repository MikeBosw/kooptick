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
-- We want to delete everything that is (1) not in use and (2) not the latest version.
DELETE FROM booking_revision WHERE (id, revision) IN (
  SELECT id, revision FROM booking_revision
  WHERE (id, revision) NOT IN (
    SELECT booking_id, booking_revision FROM invoice_booking_revision
  )
  EXCEPT
  SELECT id, MAX(revision) FROM booking_revision GROUP BY id
  LIMIT :limit
);
""")
                  .bind("limit", maxRowsToDelete)
                  .execute();
          h.createUpdate(
                  """
DELETE FROM raw_json_kooptian WHERE raw_json_id IN (
  SELECT rj.id FROM raw_json as rj
  LEFT JOIN booking_revision br ON br.named_fees_blob_id = rj.id
  WHERE br.id IS NULL
  LIMIT :limit
);
""")
              .bind("limit", maxRowsToDelete)
              .execute();
          h.createUpdate(
                  """
DELETE FROM raw_json WHERE id IN (
  SELECT rj.id FROM raw_json as rj
  LEFT JOIN booking_revision br ON br.named_fees_blob_id = rj.id
  WHERE br.id IS NULL
  LIMIT :limit
);
""")
              .bind("limit", maxRowsToDelete)
              .execute();
          Long remaining =
              h.createQuery(
                      """
SELECT COUNT(*) FROM booking_revision WHERE (id, revision) IN (
  SELECT id, revision FROM booking_revision
  WHERE (id, revision) NOT IN (
    SELECT booking_id, booking_revision FROM invoice_booking_revision
  )
  EXCEPT
  SELECT id, MAX(revision) FROM booking_revision GROUP BY id
);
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
