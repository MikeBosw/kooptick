ALTER TABLE "public"."invoice" ALTER COLUMN "invoice_number" TYPE int4;
comment on column "public"."invoice"."invoice_number" is E'Unique per Kooptian.';
