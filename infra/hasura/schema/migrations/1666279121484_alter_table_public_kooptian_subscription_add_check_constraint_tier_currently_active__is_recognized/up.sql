alter table "public"."kooptian_subscription" add constraint "tier_currently_active__is_recognized" check (tier_currently_active = ANY (ARRAY['starter'::text, 'pro'::text]));
