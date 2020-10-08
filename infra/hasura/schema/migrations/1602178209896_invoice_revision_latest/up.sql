CREATE VIEW invoice_revision_latest AS
    SELECT * FROM invoice_revision
    WHERE (id, revision) IN (
        SELECT id, MAX(revision) FROM invoice_revision GROUP BY id
    );
