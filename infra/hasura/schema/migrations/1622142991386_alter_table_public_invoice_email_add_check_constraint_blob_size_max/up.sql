alter table "public"."invoice_email" add constraint "blob_size_max" check (length(pdf_spec::text) <= 1024 * 128);
