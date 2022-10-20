alter table "public"."kooptian_subscription" add constraint "tier_selected__is_recognized" check (tier_selected in ('starter', 'pro'));
