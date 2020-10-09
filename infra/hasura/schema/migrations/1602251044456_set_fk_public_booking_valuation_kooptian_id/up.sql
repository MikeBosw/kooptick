alter table "public"."booking_valuation"
           add constraint "booking_valuation_kooptian_id_fkey"
           foreign key ("kooptian_id")
           references "public"."kooptian"
           ("id") on update restrict on delete restrict;
