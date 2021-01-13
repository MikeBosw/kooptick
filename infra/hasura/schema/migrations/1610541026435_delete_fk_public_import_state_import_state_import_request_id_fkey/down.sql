alter table "public"."import_state" add foreign key ("vendor_key") references "public"."import_request"("id") on update restrict on delete restrict;
