alter table "public"."invoice_email_draft" alter column "when_failed" drop not null;
alter table "public"."invoice_email_draft" add column "when_failed" timestamptz;
