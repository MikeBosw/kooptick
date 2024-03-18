alter table "public"."invoice" add constraint "invoice_kooptian_id_invoice_number_key" unique ("kooptian_id", "invoice_number");
