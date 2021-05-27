alter table "public"."invoice_email" add constraint "succeeded_xor_failed" check (when_succeeded IS NULL or when_failed IS NULL);
