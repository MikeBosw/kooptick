alter table "public"."kooptian_subscription" rename column "last_stripe_subscription_item_id" to "last_stripe_subscription_id";
comment on column "public"."kooptian_subscription"."last_stripe_subscription_id" is NULL;
