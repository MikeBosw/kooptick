alter table "public"."invoice" add constraint "invoice_id_invoice_series_id_key" unique ("id", "invoice_series_id");
