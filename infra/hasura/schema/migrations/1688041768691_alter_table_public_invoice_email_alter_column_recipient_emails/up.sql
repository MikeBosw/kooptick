ALTER TABLE "public"."invoice_email" ALTER COLUMN "recipient_emails" TYPE text[];
comment on column "public"."invoice_email"."recipient_emails" is E'If specified, overrides the default choice of recipient(s). By default the owner of the realty is used, which in turn can be overridden by realty_email, which in turn can be overridden by this here column.';
