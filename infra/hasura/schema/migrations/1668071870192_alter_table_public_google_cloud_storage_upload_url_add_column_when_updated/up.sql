alter table "public"."google_cloud_storage_upload_url" add column "when_updated" timestamptz
 not null default now();
