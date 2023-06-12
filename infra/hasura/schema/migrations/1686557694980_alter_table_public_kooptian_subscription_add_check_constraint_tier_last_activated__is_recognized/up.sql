alter table "public"."kooptian_subscription" drop constraint "tier_last_activated__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_last_activated__is_recognized" check (tier_last_activated = ANY (ARRAY['Starter'::text, 'Pro'::text, 'Basic'::text]));
