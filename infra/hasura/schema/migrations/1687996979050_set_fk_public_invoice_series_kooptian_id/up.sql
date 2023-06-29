alter table "public"."invoice_series"
  add constraint "invoice_series_kooptian_id_fkey"
  foreign key ("kooptian_id")
  references "public"."kooptian"
  ("id") on update restrict on delete restrict;
