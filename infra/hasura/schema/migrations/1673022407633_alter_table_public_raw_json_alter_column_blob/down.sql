alter table "public"."raw_json" drop constraint "raw_json_blob_key";
alter table "public"."raw_json" alter column "blob" drop not null;
