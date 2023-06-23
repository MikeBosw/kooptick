alter table "public"."booking_invoice_schedule_revision"
  add constraint "booking_invoice_schedule_revision_booking_id_fkey"
  foreign key ("booking_id")
  references "public"."booking"
  ("id") on update restrict on delete restrict;
