alter table "public"."client_revision"
           add constraint "client_revision_default_booking_valuation_revision_default_b"
           foreign key ("default_booking_valuation_revision", "default_booking_valuation_id")
           references "public"."booking_valuation_revision"
           ("revision", "id") on update restrict on delete restrict;
