alter table "public"."booking"
           add constraint "booking_hostfully_lead_revision_hostfully_lead_id_fkey"
           foreign key ("hostfully_lead_revision", "hostfully_lead_id")
           references "public"."hostfully_booking_lead_revision"
           ("revision", "hostfully_id") on update restrict on delete restrict;
