COMMENT ON COLUMN "public"."invoice_email"."email_blob" IS E'The recipe that should be used to generate a PDF for this invoice.';
alter table "public"."invoice_email" rename column "email_blob" to "pdf_spec";
