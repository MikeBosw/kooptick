alter table "public"."invoice_activity" add foreign key ("starting_at_invoice_revision", "invoice_id") references "public"."invoice_revision"("revision", "id") on update restrict on delete restrict;
