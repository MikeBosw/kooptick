alter table "public"."invoice_email" add column "recipient_emails" Text[]
 not null default '{}';
