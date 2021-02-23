alter table "public"."import_refresh_request" add constraint "import_refresh_request_vendor_vendor_key_key" unique ("vendor", "vendor_key");
