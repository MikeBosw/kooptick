comment on column "public"."stripe_checkout_session"."id" is E'Stripe checkout sessions created by Jooptick on behalf of Kooptians.';
alter table "public"."stripe_checkout_session" alter column "id" drop not null;
alter table "public"."stripe_checkout_session" add column "id" uuid;
