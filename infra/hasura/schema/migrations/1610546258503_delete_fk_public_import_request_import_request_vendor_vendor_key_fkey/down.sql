alter table "public"."import_request" add foreign key ("vendor_key", "vendor") references "public"."import_state"("vendor_key", "vendor") on update restrict on delete restrict;
