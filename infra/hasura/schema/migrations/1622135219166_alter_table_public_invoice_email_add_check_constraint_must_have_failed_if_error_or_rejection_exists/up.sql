alter table "public"."invoice_email" add constraint "must_have_failed_if_error_or_rejection_exists" check ((rejection_remark IS NULL and error_remark IS NULL) or when_failed IS NOT NULL);
