ALTER TABLE "public"."booking" ADD COLUMN "status" varchar(64) NULL;
ALTER TABLE "public"."booking" ADD COLUMN "guest_first_name" varchar(64) NULL;
ALTER TABLE "public"."booking" ADD COLUMN "guest_last_name" varchar(64) NULL;
ALTER TABLE "public"."booking" ADD COLUMN "revenue_cents" integer NULL;
ALTER TABLE "public"."booking" ADD COLUMN "named_fees" jsonb NULL;

ALTER TABLE "public"."booking_revision" ADD COLUMN "status" varchar(64) NULL;
ALTER TABLE "public"."booking_revision" ADD COLUMN "guest_first_name" varchar(64) NULL;
ALTER TABLE "public"."booking_revision" ADD COLUMN "guest_last_name" varchar(64) NULL;
ALTER TABLE "public"."booking_revision" ADD COLUMN "revenue_cents" integer NULL;
ALTER TABLE "public"."booking_revision" ADD COLUMN "named_fees" jsonb NULL;

