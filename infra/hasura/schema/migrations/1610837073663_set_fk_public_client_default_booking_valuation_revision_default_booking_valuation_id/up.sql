alter table "public"."client"
           add constraint "client_default_booking_valuation_revision_default_booking_va"
           foreign key ("default_booking_valuation_revision", "default_booking_valuation_id")
           references "public"."booking_valuation_revision"
           ("revision", "id") on update restrict on delete restrict;
