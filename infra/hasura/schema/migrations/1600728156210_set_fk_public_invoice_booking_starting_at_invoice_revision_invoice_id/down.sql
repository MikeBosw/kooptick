alter table "public"."invoice_booking" drop constraint "invoice_booking_starting_at_invoice_revision_invoice_id_fkey",
          add constraint "invoice_booking_invoice_id_fkey"
          foreign key ("invoice_id")
          references "public"."invoice"
          ("id")
          on update restrict
          on delete restrict;
