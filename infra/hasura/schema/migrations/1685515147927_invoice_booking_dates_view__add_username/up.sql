CREATE OR REPLACE VIEW "public"."invoice_booking_dates_view" AS 
SELECT invoice.id as invoice_id, br.id as booking_id, br.revision as booking_revision, start_ts, end_ts, username
FROM invoice
       INNER JOIN invoice_booking ib ON invoice.id = ib.invoice_id
       INNER JOIN booking_revision br ON ib.booking_id = br.id AND ib.booking_revision = br.revision
       INNER JOIN client c on invoice.client_id = c.id
       INNER JOIN kooptian k on kooptian_id = k.id
WHERE NOT ib.deleted_from_invoice;
