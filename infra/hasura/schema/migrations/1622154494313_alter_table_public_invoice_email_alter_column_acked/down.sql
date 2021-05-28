COMMENT ON COLUMN "public"."invoice_email"."acked" IS E'although this field is redundant, given when_acked, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable.';
alter table "public"."invoice_email" rename column "terminated" to "acked";
