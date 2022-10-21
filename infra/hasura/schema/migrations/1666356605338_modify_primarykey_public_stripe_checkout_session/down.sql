alter table "public"."stripe_checkout_session" drop constraint "stripe_checkout_session_pkey";
alter table "public"."stripe_checkout_session"
    add constraint "stripe_checkout_session_pkey"
    primary key ("id");
