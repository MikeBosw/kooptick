alter table "public"."invoice_email" drop constraint "succeeded_or_failed_not_both";
alter table "public"."invoice_email" add constraint "succeeded_xor_failed" check (CHECK (when_succeeded IS NULL OR when_failed IS NULL));
