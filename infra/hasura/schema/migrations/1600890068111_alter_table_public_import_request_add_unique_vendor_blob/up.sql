alter table "public"."import_request" add constraint "import_request_vendor_blob_key" unique ("vendor", "blob");
