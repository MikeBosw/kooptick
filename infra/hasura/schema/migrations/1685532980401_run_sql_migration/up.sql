CREATE OR REPLACE VIEW "public"."invoice_bookings_dates_view" AS 
 SELECT invoice.id AS invoice_id,
    br.id AS booking_id,
    br.revision AS booking_revision,
    br.start_ts,
    br.end_ts,
    k.username,
    invoice.reportable,
    invoice.client_id
   FROM ((((invoice
     JOIN invoice_booking ib ON ((invoice.id = ib.invoice_id)))
     JOIN booking_revision br ON (((ib.booking_id = br.id) AND (ib.booking_revision = br.revision))))
     JOIN client c ON ((invoice.client_id = c.id)))
     JOIN kooptian k ON ((c.kooptian_id = k.id)))
  WHERE (NOT invoice.deleted AND NOT ib.deleted_from_invoice);
