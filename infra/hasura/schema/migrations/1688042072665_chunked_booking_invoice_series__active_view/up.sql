CREATE
OR REPLACE VIEW "public"."chunked_booking_invoice_series__active_view" AS
SELECT
  *
FROM
  chunked_booking_invoice_series
WHERE
  active;
