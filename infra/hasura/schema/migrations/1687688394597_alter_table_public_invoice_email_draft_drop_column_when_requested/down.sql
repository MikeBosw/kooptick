alter table "public"."invoice_email_draft" alter column "when_requested" set default now();
alter table "public"."invoice_email_draft" alter column "when_requested" drop not null;
alter table "public"."invoice_email_draft" add column "when_requested" timestamptz;
