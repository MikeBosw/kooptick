ALTER TABLE ONLY "public"."import_state" ALTER COLUMN "most_recent_attempt_ts" DROP DEFAULT;
ALTER TABLE "public"."import_state" ALTER COLUMN "most_recent_attempt_ts" DROP NOT NULL;
