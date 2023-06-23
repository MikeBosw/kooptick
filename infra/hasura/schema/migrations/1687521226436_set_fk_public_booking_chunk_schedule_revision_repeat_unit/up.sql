alter table "public"."booking_invoice_schedule_revision"
  add constraint "booking_invoice_schedule_revision_repeat_unit_fkey"
  foreign key ("repeat_unit")
  references "public"."repeat_units"
  ("repeat_unit") on update restrict on delete restrict;
