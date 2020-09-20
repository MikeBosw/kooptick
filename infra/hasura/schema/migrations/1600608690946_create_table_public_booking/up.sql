CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE "public"."booking"("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "start_ts" timestamp with time zone NOT NULL, "end_ts" timestamp with time zone NOT NULL, "realty_id" UUID NOT NULL, PRIMARY KEY ("id") , FOREIGN KEY ("realty_id") REFERENCES "public"."realty"("id") ON UPDATE restrict ON DELETE restrict);
