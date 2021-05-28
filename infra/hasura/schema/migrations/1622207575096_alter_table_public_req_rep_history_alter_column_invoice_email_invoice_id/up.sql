ALTER TABLE "public"."req_rep_history" ALTER COLUMN "invoice_email_invoice_id" SET NOT NULL;
alter table "public"."req_rep_history" rename column "invoice_email_invoice_id" to "is_invoice_email";
