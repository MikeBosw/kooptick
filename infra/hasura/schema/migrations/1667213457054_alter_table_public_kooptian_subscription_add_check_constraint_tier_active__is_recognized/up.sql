alter table "public"."kooptian_subscription" add constraint "tier_active__is_recognized" check (tier_active = ANY (ARRAY['STARTER'::text, 'PRO'::text]));
