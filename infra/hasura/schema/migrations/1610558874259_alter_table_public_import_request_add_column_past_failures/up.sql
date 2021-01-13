ALTER TABLE "public"."import_request" ADD COLUMN "past_failures" jsonb NOT NULL DEFAULT jsonb_build_array();
