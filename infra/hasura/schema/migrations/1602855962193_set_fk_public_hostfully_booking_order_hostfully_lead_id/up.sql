alter table "public"."hostfully_booking_order"
           add constraint "hostfully_booking_order_hostfully_lead_id_fkey"
           foreign key ("hostfully_lead_id")
           references "public"."hostfully_booking_lead"
           ("hostfully_id") on update restrict on delete restrict;
