alter table "public"."booking"
           add constraint "booking_hostfully_order_id_fkey"
           foreign key ("hostfully_order_id")
           references "public"."hostfully_booking_order"
           ("hostfully_id") on update restrict on delete restrict;
