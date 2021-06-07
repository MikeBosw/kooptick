ALTER TABLE "public"."system_event" ALTER COLUMN "service" SET NOT NULL;
COMMENT ON COLUMN "public"."system_event"."service" IS E'one of: jooptick-ignite, jooptick-imp, fooptick, fe';
