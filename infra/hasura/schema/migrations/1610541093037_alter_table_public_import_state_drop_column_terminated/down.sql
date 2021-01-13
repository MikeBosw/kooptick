ALTER TABLE "public"."import_state" ADD COLUMN "terminated" bool;
ALTER TABLE "public"."import_state" ALTER COLUMN "terminated" DROP NOT NULL;
