ALTER TABLE "public"."hostfully_booking_order" ALTER COLUMN "hostfully_id" DROP NOT NULL;
COMMENT ON COLUMN "public"."hostfully_booking_order"."hostfully_id" IS E'this field can be null because Hostfully didn\'t start giving these entities IDs until November 2019';
