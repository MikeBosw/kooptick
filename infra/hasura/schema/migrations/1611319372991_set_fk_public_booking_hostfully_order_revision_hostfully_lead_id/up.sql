alter table "public"."booking"
           add constraint "booking_hostfully_order_revision_hostfully_lead_id_fkey"
           foreign key ("hostfully_order_revision", "hostfully_lead_id")
           references "public"."hostfully_booking_order_revision"
           ("revision", "hostfully_lead_id") on update restrict on delete restrict;
