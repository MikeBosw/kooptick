alter table "public"."kooptian_subscription_revision" alter column "cents_last_paid" drop not null;
alter table "public"."kooptian_subscription_revision" add column "cents_last_paid" int4;
