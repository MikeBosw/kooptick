ALTER TABLE "public"."hostfully_booking_order_revision" ALTER COLUMN "hostfully_id" DROP NOT NULL;
ALTER TABLE "public"."hostfully_booking_order_revision" ADD CONSTRAINT "hostfully_booking_order_revision_hostfully_id_key" UNIQUE ("hostfully_id");
