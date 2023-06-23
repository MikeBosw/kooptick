alter table "public"."booking_invoice_schedule_revision"
  add constraint "booking_invoice_schedule_revision_kooptian_id_fkey"
  foreign key ("kooptian_id")
  references "public"."kooptian"
  ("id") on update restrict on delete restrict;
