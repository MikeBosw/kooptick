alter table "public"."kooptian_subscription" drop constraint "tier_active__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_active__is_recognized" check (tier_active = ANY (ARRAY['Starter'::text, 'Pro'::text, 'Basic'::text]));
