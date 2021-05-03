ALTER TABLE "public"."import_refresh_history" ADD COLUMN "when_acknowledged_cumulative" integer[] NOT NULL DEFAULT array[]::integer[];
