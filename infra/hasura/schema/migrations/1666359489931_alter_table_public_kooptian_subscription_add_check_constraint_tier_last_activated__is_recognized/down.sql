alter table "public"."kooptian_subscription" drop constraint "tier_last_activated__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_last_activated__is_recognized" check (CHECK (tier_last_activated = ANY (ARRAY['starter'::text, 'pro'::text])));
