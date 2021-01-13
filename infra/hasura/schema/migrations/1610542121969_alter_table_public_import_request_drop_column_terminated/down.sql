ALTER TABLE "public"."import_request" ADD COLUMN "terminated" bool;
ALTER TABLE "public"."import_request" ALTER COLUMN "terminated" DROP NOT NULL;
ALTER TABLE "public"."import_request" ALTER COLUMN "terminated" SET DEFAULT false;
