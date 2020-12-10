alter table "public"."invoice"
           add constraint "invoice_default_booking_valuation_id_fkey"
           foreign key ("default_booking_valuation_id")
           references "public"."booking_valuation"
           ("id") on update restrict on delete restrict;
