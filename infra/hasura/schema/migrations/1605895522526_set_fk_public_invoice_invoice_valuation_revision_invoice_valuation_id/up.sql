alter table "public"."invoice"
           add constraint "invoice_invoice_valuation_revision_invoice_valuation_id_fkey"
           foreign key ("invoice_valuation_revision", "invoice_valuation_id")
           references "public"."invoice_valuation_revision"
           ("revision", "id") on update restrict on delete restrict;
