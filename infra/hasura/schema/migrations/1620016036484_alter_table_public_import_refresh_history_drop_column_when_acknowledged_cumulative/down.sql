ALTER TABLE "public"."import_refresh_history" ADD COLUMN "when_acknowledged_cumulative" _timestamptz;
ALTER TABLE "public"."import_refresh_history" ALTER COLUMN "when_acknowledged_cumulative" DROP NOT NULL;
ALTER TABLE "public"."import_refresh_history" ALTER COLUMN "when_acknowledged_cumulative" SET DEFAULT ARRAY[]::timestamp with time zone[];
