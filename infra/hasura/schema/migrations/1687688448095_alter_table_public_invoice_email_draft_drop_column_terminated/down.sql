alter table "public"."invoice_email_draft" alter column "terminated" set default false;
alter table "public"."invoice_email_draft" alter column "terminated" drop not null;
alter table "public"."invoice_email_draft" add column "terminated" bool;
