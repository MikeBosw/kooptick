alter table "public"."hostfully_booking_order"
           add constraint "hostfully_booking_order_kooptick_id_fkey"
           foreign key ("kooptick_id")
           references "public"."booking"
           ("id") on update restrict on delete restrict;
