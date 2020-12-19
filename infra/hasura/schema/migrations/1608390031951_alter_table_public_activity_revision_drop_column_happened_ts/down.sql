ALTER TABLE "public"."activity_revision" ADD COLUMN "happened_ts" timestamptz;
ALTER TABLE "public"."activity_revision" ALTER COLUMN "happened_ts" DROP NOT NULL;
