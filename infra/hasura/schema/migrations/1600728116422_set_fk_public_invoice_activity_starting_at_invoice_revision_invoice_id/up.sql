alter table "public"."invoice_activity" drop constraint "invoice_activity_invoice_id_fkey",
             add constraint "invoice_activity_starting_at_invoice_revision_invoice_id_fke"
             foreign key ("starting_at_invoice_revision", "invoice_id")
             references "public"."invoice_revision"
             ("revision", "id") on update restrict on delete restrict;
