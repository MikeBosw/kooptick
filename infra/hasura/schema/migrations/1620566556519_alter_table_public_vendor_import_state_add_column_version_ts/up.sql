ALTER TABLE "public"."vendor_import_state" ADD COLUMN "version_ts" Timestamp with time zone NOT NULL DEFAULT now();
