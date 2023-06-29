alter table "public"."invoice_booking"
  add constraint "invoice_booking_invoice_series_id_fkey"
  foreign key ("invoice_series_id")
  references "public"."invoice_series"
  ("id") on update restrict on delete restrict;
