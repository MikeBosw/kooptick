alter table "public"."invoice_valuation_revision"
           add constraint "invoice_valuation_revision_kooptian_id_fkey"
           foreign key ("kooptian_id")
           references "public"."kooptian"
           ("id") on update restrict on delete restrict;
