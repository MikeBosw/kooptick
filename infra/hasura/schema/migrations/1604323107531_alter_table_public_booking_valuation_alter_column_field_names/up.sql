ALTER TABLE "public"."booking_valuation" ALTER COLUMN "field_names" TYPE text[];
ALTER TABLE ONLY "public"."booking_valuation" ALTER COLUMN "field_names" SET DEFAULT '{}';
