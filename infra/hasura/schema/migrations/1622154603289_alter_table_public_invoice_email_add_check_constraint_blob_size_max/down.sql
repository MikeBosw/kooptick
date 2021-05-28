alter table "public"."invoice_email" drop constraint "blob_size_max";
alter table "public"."invoice_email" add constraint "blob_size_max" check (CHECK (length(pdf_spec::text) <= (1024 * 128)));
