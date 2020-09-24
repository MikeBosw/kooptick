alter table "public"."invoice_booking" add foreign key ("booking_revision", "booking_id") references "public"."booking_revision"("revision", "id") on update restrict on delete restrict;
