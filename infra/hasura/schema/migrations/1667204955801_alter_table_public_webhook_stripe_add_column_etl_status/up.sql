alter table "public"."webhook_stripe" add column "etl_status" text
 not null default 'NOTHING_DONE';
