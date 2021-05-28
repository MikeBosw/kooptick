ALTER TABLE "public"."req_rep_history" ALTER COLUMN "invoice_email_invoice_id" DROP NOT NULL;
alter table "public"."req_rep_history" rename column "is_invoice_email" to "invoice_email_invoice_id";
