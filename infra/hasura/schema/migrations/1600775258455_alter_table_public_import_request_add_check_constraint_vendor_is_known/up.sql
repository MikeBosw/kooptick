alter table "public"."import_request" add constraint "vendor_is_known" check (vendor = 'hostfully');
