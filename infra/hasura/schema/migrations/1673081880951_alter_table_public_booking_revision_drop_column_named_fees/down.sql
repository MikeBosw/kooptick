alter table "public"."booking_revision" alter column "named_fees" drop not null;
alter table "public"."booking_revision" add column "named_fees" jsonb;
