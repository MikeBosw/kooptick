ALTER TABLE "public"."invoice" ADD COLUMN "date" timestamp with time zone NOT NULL DEFAULT now();
