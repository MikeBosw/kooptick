CREATE  INDEX "invoice_email_draft_invoice_id_batch_id_key" on
  "public"."invoice_email_draft" using btree ("batch_id", "invoice_id");
