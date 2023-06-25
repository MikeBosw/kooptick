alter table "public"."invoice_email_draft" add constraint "invoice_email_draft_invoice_id_batch_id_key" unique (batch_id, invoice_id);
alter table "public"."invoice_email_draft" alter column "batch_id" drop not null;
alter table "public"."invoice_email_draft" add column "batch_id" uuid;
