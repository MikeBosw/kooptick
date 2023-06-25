comment on column "public"."invoice_email"."recipient_emails" is NULL;
ALTER TABLE "public"."invoice_email" ALTER COLUMN "recipient_emails" TYPE ARRAY;
