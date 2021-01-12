alter table "public"."booking"
           add constraint "booking_hostfully_lead_id_fkey"
           foreign key ("hostfully_lead_id")
           references "public"."hostfully_booking_lead"
           ("hostfully_id") on update restrict on delete restrict;
