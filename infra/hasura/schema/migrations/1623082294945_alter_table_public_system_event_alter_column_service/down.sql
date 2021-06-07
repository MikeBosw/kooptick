ALTER TABLE "public"."system_event" ALTER COLUMN "service" DROP NOT NULL;
COMMENT ON COLUMN "public"."system_event"."service" IS E'';
