alter table "public"."invoice_activity" drop constraint "invoice_activity_starting_at_invoice_revision_invoice_id_fke",
          add constraint "invoice_activity_invoice_id_fkey"
          foreign key ("invoice_id")
          references "public"."invoice"
          ("id")
          on update restrict
          on delete restrict;
