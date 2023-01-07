alter table "public"."raw_json" alter column "blob" set not null;
alter table "public"."raw_json" add constraint "raw_json_blob_key" unique ("blob");
