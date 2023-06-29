alter table "public"."chunked_booking_invoice_series"
  add constraint "chunked_booking_invoice_series_repeat_unit_fkey"
  foreign key ("repeat_unit")
  references "public"."repeat_unit"
  ("repeat_unit") on update restrict on delete restrict;
