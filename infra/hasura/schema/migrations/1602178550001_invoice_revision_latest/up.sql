DROP VIEW invoice_revision_latest;

CREATE VIEW invoice_revision_latest AS SELECT id, MAX(revision) AS revision FROM invoice_revision GROUP BY id;
