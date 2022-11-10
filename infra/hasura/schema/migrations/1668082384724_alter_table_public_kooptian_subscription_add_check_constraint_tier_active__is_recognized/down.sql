alter table "public"."kooptian_subscription" drop constraint "tier_active__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_active__is_recognized" check (CHECK (tier_active = ANY (ARRAY['STARTER'::text, 'PRO'::text])));
