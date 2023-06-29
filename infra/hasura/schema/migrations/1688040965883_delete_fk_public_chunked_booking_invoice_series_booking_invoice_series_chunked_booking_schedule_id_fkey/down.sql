alter table "public"."chunked_booking_invoice_series"
  add constraint "booking_invoice_series_chunked_booking_schedule_id_fkey"
  foreign key ("chunked_booking_schedule_id")
  references "public"."chunked_booking_schedule"
  ("id") on update restrict on delete restrict;
