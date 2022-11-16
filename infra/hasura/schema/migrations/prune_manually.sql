BEGIN;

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
SELECT COUNT(*) FROM to_delete;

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
  LIMIT 1000
  );

WITH to_delete AS (
  WITH hostfully_lead_revisions_in_use AS (
    SELECT leads.hostfully_id, leads.revision
    FROM hostfully_booking_lead_revision leads
           INNER JOIN booking_revision br on leads.revision = br.hostfully_lead_revision and
                                             leads.hostfully_id = br.hostfully_lead_id
    ),
       hostfully_lead_revisions_latest AS (
         SELECT leads.hostfully_id, max(leads.revision)
         FROM hostfully_booking_lead_revision leads
         GROUP BY hostfully_id
         )
  SELECT hostfully_id, revision
  FROM hostfully_booking_lead_revision
  WHERE (hostfully_id, revision) NOT IN (
    SELECT *
    FROM hostfully_lead_revisions_in_use
    )
    AND (hostfully_id, revision) NOT IN (
    SELECT *
    FROM hostfully_lead_revisions_latest
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM hostfully_booking_lead_revision
WHERE (hostfully_id, revision) IN (
  SELECT hostfully_id, revision
  FROM to_delete
  LIMIT 1000
  );

WITH to_delete AS (
  WITH hostfully_order_revisions_in_use AS (
    SELECT orders.hostfully_lead_id, orders.revision
    FROM hostfully_booking_order_revision orders
           INNER JOIN booking_revision br on orders.revision = br.hostfully_order_revision and
                                             orders.hostfully_lead_id = br.hostfully_lead_id
    ),
       hostfully_order_revisions_latest AS (
         SELECT orders.hostfully_lead_id, max(orders.revision)
         FROM hostfully_booking_order_revision orders
         GROUP BY hostfully_lead_id
         )
  SELECT hostfully_lead_id, revision
  FROM hostfully_booking_order_revision
  WHERE (hostfully_lead_id, revision) NOT IN (
    SELECT *
    FROM hostfully_order_revisions_in_use
    )
    AND (hostfully_lead_id, revision) NOT IN (
    SELECT *
    FROM hostfully_order_revisions_latest
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM hostfully_booking_order_revision
WHERE (hostfully_lead_id, revision) IN (
  SELECT hostfully_lead_id, revision
  FROM to_delete
  LIMIT 1000
  );

WITH to_delete AS (
  WITH realty_revisions_in_use_by_booking AS (
    SELECT rr.id, rr.revision
    FROM booking_revision br
           INNER JOIN realty_revision rr
                      ON br.realty_id = rr.id AND br.realty_revision = rr.revision
    ),
       realty_revisions_in_use_by_activity AS (
         SELECT rr.id, rr.revision
         FROM invoice_activity_revision iar
                INNER JOIN realty_revision rr
                           ON iar.realty_id = rr.id AND iar.realty_revision = rr.revision
         ),
       realty_revisions_latest AS (
         SELECT id, max(revision)
         from realty_revision
         GROUP BY id
         )
  SELECT id, revision
  FROM realty_revision
  WHERE (id, revision) NOT IN (
    SELECT *
    FROM realty_revisions_in_use_by_booking
    )
    AND (id, revision) NOT IN (
    SELECT *
    FROM realty_revisions_latest
    )
    AND (id, revision) NOT IN (
    SELECT *
    FROM realty_revisions_in_use_by_activity
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM realty_revision
WHERE (id, revision) IN (
  SELECT id, revision
  FROM to_delete
  LIMIT 1000
  );

WITH to_delete AS (
  WITH hostfully_realty_revisions_in_use AS (
    SELECT hr.hostfully_id, hr.revision
    FROM realty_revision rr
           INNER JOIN hostfully_realty_revision hr ON hr.hostfully_id = rr.hostfully_id
      AND hr.revision = rr.hostfully_revision
    ),
       hostfully_realty_revisions_latest AS (
         SELECT hostfully_id, max(revision) FROM hostfully_realty_revision GROUP BY hostfully_id
         )
  SELECT hostfully_id, revision
  FROM hostfully_realty_revision
  WHERE (hostfully_id, revision) NOT IN (
    SELECT *
    FROM hostfully_realty_revisions_in_use
    )
    AND (hostfully_id, revision) NOT IN (
    SELECT *
    FROM hostfully_realty_revisions_latest
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM hostfully_realty_revision
WHERE (hostfully_id, revision) IN (
  SELECT hostfully_id, revision
  FROM to_delete
  LIMIT 1000
  );

WITH to_delete AS (
  WITH client_revisions_in_use_rr AS (
    SELECT cr.id, cr.revision
    FROM realty_revision rr
           INNER JOIN client_revision cr
                      ON rr.client_id = cr.id AND rr.client_revision = cr.revision
    ),
       client_revisions_in_use_ir AS (
         SELECT cr.id, cr.revision
         FROM invoice_revision ir
                INNER JOIN client_revision cr
                           ON ir.client_id = cr.id AND ir.client_revision = cr.revision
         ),
       client_revisions_latest AS (
         SELECT id, max(revision)
         from client_revision
         GROUP BY id
         )
  SELECT id, revision
  FROM client_revision
  WHERE (id, revision) NOT IN (
    SELECT *
    FROM client_revisions_in_use_rr
    )
    AND (id, revision) NOT IN (
    SELECT *
    FROM client_revisions_in_use_ir
    )
    AND (id, revision) NOT IN (
    SELECT *
    FROM client_revisions_latest
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM client_revision
WHERE (id, revision) IN (
  SELECT id, revision
  FROM to_delete
  LIMIT 1000
  );

WITH to_delete AS (
  WITH hostfully_client_revisions_latest AS (
    SELECT hostfully_id, max(revision) FROM hostfully_client_revision GROUP BY hostfully_id
    )
  SELECT hostfully_id, revision
  FROM hostfully_client_revision
  WHERE (hostfully_id, revision) NOT IN (
    SELECT *
    FROM hostfully_client_revisions_latest
    )
  AND revision_ts < (select now() - interval '2 month')
  )
DELETE
FROM hostfully_client_revision
WHERE (hostfully_id, revision) IN (
  SELECT hostfully_id, revision
  FROM to_delete
  LIMIT 1000
  );

COMMIT;
