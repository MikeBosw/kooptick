alter table "public"."invoice_activity" add foreign key ("activity_id", "activity_revision") references "public"."activity_revision"("id", "revision") on update restrict on delete restrict;
