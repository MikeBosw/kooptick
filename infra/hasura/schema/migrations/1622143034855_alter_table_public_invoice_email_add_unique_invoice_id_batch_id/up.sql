alter table "public"."invoice_email" add constraint "invoice_email_invoice_id_batch_id_key" unique ("invoice_id", "batch_id");
