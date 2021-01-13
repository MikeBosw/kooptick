alter table "public"."import_request"
           add constraint "import_request_vendor_vendor_key_fkey"
           foreign key ("vendor", "vendor_key")
           references "public"."import_state"
           ("vendor", "vendor_key") on update restrict on delete restrict;
