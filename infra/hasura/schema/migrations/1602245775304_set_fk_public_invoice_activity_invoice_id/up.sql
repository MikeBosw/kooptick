alter table "public"."invoice_activity"
           add constraint "invoice_activity_invoice_id_fkey"
           foreign key ("invoice_id")
           references "public"."invoice"
           ("id") on update restrict on delete restrict;
