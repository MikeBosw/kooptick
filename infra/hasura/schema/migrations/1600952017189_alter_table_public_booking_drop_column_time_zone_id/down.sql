ALTER TABLE "public"."booking" ADD COLUMN "time_zone_id" varchar;
ALTER TABLE "public"."booking" ALTER COLUMN "time_zone_id" DROP NOT NULL;
