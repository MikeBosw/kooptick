comment on column "public"."kooptian_subscription"."cents_last_paid" is E'Tracks Kooptian subscriptions. The subscription state is needed not just by the front-end but also by the backends to enforce payment-based restrictions.';
alter table "public"."kooptian_subscription" alter column "cents_last_paid" drop not null;
alter table "public"."kooptian_subscription" add column "cents_last_paid" int4;
