alter table "public"."invoice_booking"
           add constraint "invoice_booking_starting_at_invoice_revision_invoice_id_fkey"
           foreign key ("starting_at_invoice_revision", "invoice_id")
           references "public"."invoice_revision"
           ("revision", "id") on update restrict on delete restrict;
