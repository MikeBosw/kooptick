alter table "public"."invoice_booking"
           add constraint "invoice_booking_booking_valuation_revision_booking_valuation"
           foreign key ("booking_valuation_revision", "booking_valuation_id")
           references "public"."booking_valuation_revision"
           ("revision", "id") on update restrict on delete restrict;
