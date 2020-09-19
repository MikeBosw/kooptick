ALTER TABLE "public"."realty" ADD COLUMN "id_hostfully" text;
ALTER TABLE "public"."realty" ALTER COLUMN "id_hostfully" DROP NOT NULL;
