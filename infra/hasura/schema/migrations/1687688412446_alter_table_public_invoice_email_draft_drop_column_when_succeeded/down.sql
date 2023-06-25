alter table "public"."invoice_email_draft" alter column "when_succeeded" drop not null;
alter table "public"."invoice_email_draft" add column "when_succeeded" timestamptz;
