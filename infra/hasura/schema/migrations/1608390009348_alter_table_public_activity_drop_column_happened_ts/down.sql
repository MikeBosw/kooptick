ALTER TABLE "public"."activity" ADD COLUMN "happened_ts" timestamptz;
ALTER TABLE "public"."activity" ALTER COLUMN "happened_ts" DROP NOT NULL;
