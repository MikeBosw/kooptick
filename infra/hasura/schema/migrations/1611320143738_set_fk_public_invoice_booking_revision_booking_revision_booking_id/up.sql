alter table "public"."invoice_booking_revision"
           add constraint "invoice_booking_revision_booking_revision_booking_id_fkey"
           foreign key ("booking_revision", "booking_id")
           references "public"."booking_revision"
           ("revision", "id") on update restrict on delete restrict;
