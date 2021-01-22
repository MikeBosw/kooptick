alter table "public"."booking_revision"
           add constraint "booking_revision_hostfully_lead_revision_hostfully_lead_id_f"
           foreign key ("hostfully_lead_revision", "hostfully_lead_id")
           references "public"."hostfully_booking_lead_revision"
           ("revision", "hostfully_id") on update restrict on delete restrict;
