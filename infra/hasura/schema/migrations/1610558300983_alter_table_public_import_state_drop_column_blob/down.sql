ALTER TABLE "public"."import_state" ADD COLUMN "blob" jsonb;
ALTER TABLE "public"."import_state" ALTER COLUMN "blob" DROP NOT NULL;
