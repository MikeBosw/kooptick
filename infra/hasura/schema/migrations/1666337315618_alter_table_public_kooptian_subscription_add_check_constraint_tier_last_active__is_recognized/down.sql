alter table "public"."kooptian_subscription" drop constraint "tier_last_active__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_currently_active__is_recognized" check (CHECK (tier_last_activated = ANY (ARRAY['starter'::text, 'pro'::text])));
