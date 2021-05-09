ALTER TABLE "public"."import_request" ADD COLUMN "most_recent_update_ts" Timestamp with time zone NOT NULL DEFAULT now();
