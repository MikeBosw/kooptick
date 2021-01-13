ALTER TABLE "public"."import_request" ADD COLUMN "succeeded_ever" bool;
ALTER TABLE "public"."import_request" ALTER COLUMN "succeeded_ever" DROP NOT NULL;
ALTER TABLE "public"."import_request" ALTER COLUMN "succeeded_ever" SET DEFAULT false;
