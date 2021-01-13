ALTER TABLE "public"."import_state" ADD COLUMN "succeeded_ever" bool;
ALTER TABLE "public"."import_state" ALTER COLUMN "succeeded_ever" DROP NOT NULL;
ALTER TABLE "public"."import_state" ALTER COLUMN "succeeded_ever" SET DEFAULT false;
