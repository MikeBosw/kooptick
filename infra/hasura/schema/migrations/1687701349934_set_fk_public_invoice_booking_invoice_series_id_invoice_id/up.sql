alter table "public"."invoice_booking"
  add constraint "invoice_booking_invoice_series_id_invoice_id_fkey"
  foreign key ("invoice_series_id", "invoice_id")
  references "public"."invoice"
  ("invoice_series_id", "id") on update restrict on delete restrict;
