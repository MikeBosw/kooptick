ALTER TABLE "public"."import_refresh_history" ALTER COLUMN "when_recognized_cumulative" TYPE timestamptz[];
alter table "public"."import_refresh_history" rename column "when_recognized_cumulative" to "when_acknowledged_cumulative";
