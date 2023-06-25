ALTER TABLE "public"."invoice_email" ALTER COLUMN "recipient_emails" TYPE text[];
comment on column "public"."invoice_email"."recipient_emails" is E'If specified, overrides the default choice of recipient(s).';
