ALTER TABLE "public"."req_rep_history" ADD COLUMN "is_invoice_email" uuid;
ALTER TABLE "public"."req_rep_history" ALTER COLUMN "is_invoice_email" DROP NOT NULL;
COMMENT ON COLUMN "public"."req_rep_history"."is_invoice_email" IS E'This column exists because future request types will go in this table.';
