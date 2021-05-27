alter table "public"."invoice_email" drop constraint "succeeded_xor_failed";
alter table "public"."invoice_email" add constraint "succeeded_or_failed_not_both" check (when_succeeded IS NULL OR when_failed IS NULL);
