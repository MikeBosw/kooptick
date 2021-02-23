ALTER TABLE "public"."import_refresh_history" ALTER COLUMN "when_recognized_cumulative" TYPE ARRAY;
alter table "public"."import_refresh_history" rename column "when_acknowledged_cumulative" to "when_recognized_cumulative";
