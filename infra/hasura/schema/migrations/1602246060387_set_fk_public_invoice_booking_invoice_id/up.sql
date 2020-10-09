alter table "public"."invoice_booking"
           add constraint "invoice_booking_invoice_id_fkey"
           foreign key ("invoice_id")
           references "public"."invoice"
           ("id") on update restrict on delete restrict;
