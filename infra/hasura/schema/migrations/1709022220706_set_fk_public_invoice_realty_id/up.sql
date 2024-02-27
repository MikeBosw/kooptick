alter table "public"."invoice"
  add constraint "invoice_realty_id_fkey"
  foreign key ("realty_id")
  references "public"."realty"
  ("id") on update restrict on delete restrict;
