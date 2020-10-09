alter table "public"."invoice_activity"
           add constraint "invoice_activity_activity_id_fkey"
           foreign key ("activity_id")
           references "public"."activity"
           ("id") on update restrict on delete restrict;
