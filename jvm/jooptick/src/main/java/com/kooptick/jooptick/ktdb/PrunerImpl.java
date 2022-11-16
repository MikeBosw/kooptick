package com.kooptick.jooptick.ktdb;

import java.util.function.Function;
import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.Jdbi;

interface PrunerImpl extends Pruner {
  Jdbi jdbi();

  default <T> T inTransaction(Function<Handle, T> cmd) {
    return jdbi().withHandle(h -> h.inTransaction(cmd::apply));
  }

  default Pruning pruneBookings(int maxRowsToDelete) {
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
SELECT id, revision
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
          return new Pruning(pruned, remaining);
        });
  }
}
