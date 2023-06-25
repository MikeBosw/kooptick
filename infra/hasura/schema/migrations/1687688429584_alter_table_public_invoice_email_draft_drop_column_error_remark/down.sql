alter table "public"."invoice_email_draft" alter column "error_remark" drop not null;
alter table "public"."invoice_email_draft" add column "error_remark" text;
