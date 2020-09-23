ALTER TABLE "public"."realty" ADD COLUMN "address" int4;
ALTER TABLE "public"."realty" ALTER COLUMN "address" DROP NOT NULL;
