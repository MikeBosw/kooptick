alter table "public"."invoice_email_draft" alter column "when_composed" drop not null;
ALTER TABLE "public"."invoice_email_draft" ALTER COLUMN "when_composed" drop default;
