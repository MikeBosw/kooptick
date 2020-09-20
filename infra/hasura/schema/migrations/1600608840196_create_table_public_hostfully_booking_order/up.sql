CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE "public"."hostfully_booking_order"("kooptick_id" uuid NOT NULL DEFAULT uuid_generate_v4(), "hostfully_id" text NOT NULL, "blob" jsonb NOT NULL, "import_ts" timestamp with time zone NOT NULL, PRIMARY KEY ("kooptick_id") , UNIQUE ("hostfully_id"));
