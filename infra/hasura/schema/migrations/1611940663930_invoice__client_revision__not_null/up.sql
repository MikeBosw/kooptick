BEGIN;

WITH cr AS (SELECT id, max(revision) as revision FROM client_revision GROUP BY id)
UPDATE invoice SET client_revision = cr.revision
FROM cr WHERE cr.id = invoice.client_id;

WITH cr AS (SELECT id, max(revision) as revision FROM client_revision GROUP BY id)
UPDATE invoice_revision SET client_revision = cr.revision
FROM cr WHERE cr.id = invoice_revision.client_id;

ALTER TABLE invoice ALTER COLUMN client_revision SET NOT NULL;
ALTER TABLE invoice_revision ALTER COLUMN client_revision SET NOT NULL;

COMMIT;
