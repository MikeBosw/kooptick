ALTER TABLE "public"."import_request" ADD COLUMN "blob" jsonb;
ALTER TABLE "public"."import_request" ALTER COLUMN "blob" DROP NOT NULL;
