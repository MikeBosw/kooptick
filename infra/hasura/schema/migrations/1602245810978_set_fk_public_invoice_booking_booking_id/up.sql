alter table "public"."invoice_booking"
           add constraint "invoice_booking_booking_id_fkey"
           foreign key ("booking_id")
           references "public"."booking"
           ("id") on update restrict on delete restrict;
