ALTER TABLE "public"."booking_valuation" ALTER COLUMN "field_names" TYPE ARRAY;
ALTER TABLE ONLY "public"."booking_valuation" ALTER COLUMN "field_names" DROP DEFAULT;
