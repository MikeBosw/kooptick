alter table "public"."invoice_activity_revision" add column "from_csv_upload" boolean
 not null default 'false';
