COMMENT ON COLUMN "public"."invoice_email"."email_blob" IS E'';
alter table "public"."invoice_email" rename column "pdf_spec" to "email_blob";
