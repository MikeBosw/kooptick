alter table "public"."booking_revision"
           add constraint "booking_revision_hostfully_order_revision_hostfully_lead_id_"
           foreign key ("hostfully_order_revision", "hostfully_lead_id")
           references "public"."hostfully_booking_order_revision"
           ("revision", "hostfully_lead_id") on update restrict on delete restrict;
