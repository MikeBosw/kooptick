ALTER TABLE "public"."realty_revision" ADD COLUMN "address" int4;
ALTER TABLE "public"."realty_revision" ALTER COLUMN "address" DROP NOT NULL;
