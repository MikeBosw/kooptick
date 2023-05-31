CREATE OR REPLACE VIEW invoice_activities_dates_view AS
SELECT invoice.id, ar.id as activity_id, ar.revision as activity_revision, ia.happened_ts, username
FROM invoice
       INNER JOIN invoice_activity ia ON invoice.id = ia.invoice_id
       INNER JOIN activity_revision ar ON ia.activity_id = ar.id AND ia.activity_revision = ar.revision
       INNER JOIN kooptian k on ar.kooptian_id = k.id
WHERE NOT ia.deleted_from_invoice;
