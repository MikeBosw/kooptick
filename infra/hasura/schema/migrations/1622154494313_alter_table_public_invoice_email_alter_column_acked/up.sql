COMMENT ON COLUMN "public"."invoice_email"."acked" IS E'although this field is redundant, given when_succeeded and when_failed, we need this to implement the only-one-unacked-per-invoice-id constraint. Null values are skipped by the unique index we would use for that, so we need something non-nullable.';
alter table "public"."invoice_email" rename column "acked" to "terminated";
