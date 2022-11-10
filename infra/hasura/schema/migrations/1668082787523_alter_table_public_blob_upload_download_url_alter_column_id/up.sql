comment on column "public"."blob_upload_download_url"."id" is E'The funny prefix (budu_) is me debasing myself to accommodate Jdbi3\'s inability to handle ambiguous column names when joining objects.';
alter table "public"."blob_upload_download_url" rename column "id" to "budu_id";
