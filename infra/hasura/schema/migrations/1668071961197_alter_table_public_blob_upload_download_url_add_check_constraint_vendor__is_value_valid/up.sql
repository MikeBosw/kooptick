alter table "public"."blob_upload_download_url" add constraint "vendor__is_value_valid" check (vendor = 'google');
