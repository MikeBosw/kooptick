alter table "public"."invoice_email" add constraint "must_be_acked_to_fail_or_succeed" check (when_acked IS NOT NULL or (when_succeeded IS NULL AND when_failed IS NULL));
