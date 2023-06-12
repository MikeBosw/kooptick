alter table "public"."kooptian_subscription" drop constraint "tier_preferred__is_recognized";
alter table "public"."kooptian_subscription" add constraint "tier_preferred__is_recognized" check (tier_preferred = ANY (ARRAY['Starter'::text, 'Pro'::text, 'Basic'::text]));
