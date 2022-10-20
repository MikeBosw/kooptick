alter table "public"."webhook_stripe_customer"
  add constraint "webhook_stripe_customer_stripe_customer_id_fkey"
  foreign key ("stripe_customer_id")
  references "public"."kooptian"
  ("stripe_customer_id") on update restrict on delete restrict;
