ALTER TABLE "public"."booking" DROP COLUMN "status";
ALTER TABLE "public"."booking" DROP COLUMN "guest_first_name";
ALTER TABLE "public"."booking" DROP COLUMN "guest_last_name";
ALTER TABLE "public"."booking" DROP COLUMN "revenue_cents";
ALTER TABLE "public"."booking" DROP COLUMN "named_fees";

ALTER TABLE "public"."booking_revision" DROP COLUMN "status";
ALTER TABLE "public"."booking_revision" DROP COLUMN "guest_first_name";
ALTER TABLE "public"."booking_revision" DROP COLUMN "guest_last_name";
ALTER TABLE "public"."booking_revision" DROP COLUMN "revenue_cents";
ALTER TABLE "public"."booking_revision" DROP COLUMN "named_fees";
