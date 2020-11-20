CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE "public"."invoice_valuation"("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "formula" jsonb NOT NULL, PRIMARY KEY ("id") ); COMMENT ON TABLE "public"."invoice_valuation" IS E'The formula defining how to calculate the payout amount or the amount to charge.';
