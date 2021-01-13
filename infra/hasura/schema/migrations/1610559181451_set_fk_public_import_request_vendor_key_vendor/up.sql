alter table "public"."import_request"
           add constraint "import_request_vendor_key_vendor_fkey"
           foreign key ("vendor_key", "vendor")
           references "public"."vendor_import_state"
           ("vendor_key", "vendor") on update restrict on delete restrict;
