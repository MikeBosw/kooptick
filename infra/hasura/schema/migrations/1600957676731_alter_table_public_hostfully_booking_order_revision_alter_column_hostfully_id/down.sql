ALTER TABLE "public"."hostfully_booking_order_revision" ALTER COLUMN "hostfully_id" SET NOT NULL;
ALTER TABLE "public"."hostfully_booking_order_revision" DROP CONSTRAINT "hostfully_booking_order_revision_hostfully_id_key";
