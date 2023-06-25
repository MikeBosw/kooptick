alter table "public"."invoice_email_draft" alter column "when_acked" drop not null;
alter table "public"."invoice_email_draft" add column "when_acked" timestamptz;
