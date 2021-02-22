alter table "public"."import_request" add constraint "import_request_kooptian_id_vendor_vendor_key_key" unique ("kooptian_id", "vendor", "vendor_key");
