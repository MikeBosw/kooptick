CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE "public"."realty"("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "kooptian_id" UUID NOT NULL, "name" varchar(512) NOT NULL, "address" integer NOT NULL, "id_hostfully" text NOT NULL, PRIMARY KEY ("id") , FOREIGN KEY ("kooptian_id") REFERENCES "public"."kooptian"("id") ON UPDATE restrict ON DELETE restrict);
