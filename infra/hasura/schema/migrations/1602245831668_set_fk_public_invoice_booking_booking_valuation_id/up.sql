alter table "public"."invoice_booking"
           add constraint "invoice_booking_booking_valuation_id_fkey"
           foreign key ("booking_valuation_id")
           references "public"."booking_valuation"
           ("id") on update restrict on delete restrict;
