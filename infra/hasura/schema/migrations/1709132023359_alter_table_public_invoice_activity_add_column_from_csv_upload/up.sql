alter table "public"."invoice_activity" add column "from_csv_upload" boolean
 not null default 'false';
