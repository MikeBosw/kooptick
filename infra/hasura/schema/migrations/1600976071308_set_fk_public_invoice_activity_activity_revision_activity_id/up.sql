alter table "public"."invoice_activity"
           add constraint "invoice_activity_activity_revision_activity_id_fkey"
           foreign key ("activity_revision", "activity_id")
           references "public"."activity_revision"
           ("revision", "id") on update restrict on delete restrict;
