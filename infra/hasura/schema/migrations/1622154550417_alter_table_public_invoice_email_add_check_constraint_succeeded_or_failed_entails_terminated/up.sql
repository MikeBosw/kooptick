alter table "public"."invoice_email" add constraint "succeeded_or_failed_entails_terminated" check ((when_succeeded IS NULL AND when_failed IS NULL) or terminated);
