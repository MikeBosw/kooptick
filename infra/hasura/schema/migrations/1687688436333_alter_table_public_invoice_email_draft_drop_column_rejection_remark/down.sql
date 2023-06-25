alter table "public"."invoice_email_draft" alter column "rejection_remark" drop not null;
alter table "public"."invoice_email_draft" add column "rejection_remark" text;
