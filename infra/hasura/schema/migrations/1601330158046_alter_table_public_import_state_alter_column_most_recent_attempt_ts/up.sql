ALTER TABLE ONLY "public"."import_state" ALTER COLUMN "most_recent_attempt_ts" SET DEFAULT now();
ALTER TABLE "public"."import_state" ALTER COLUMN "most_recent_attempt_ts" SET NOT NULL;
