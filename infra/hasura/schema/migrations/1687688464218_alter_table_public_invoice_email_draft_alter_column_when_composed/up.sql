alter table "public"."invoice_email_draft" alter column "when_composed" set default now();
alter table "public"."invoice_email_draft" alter column "when_composed" set not null;
