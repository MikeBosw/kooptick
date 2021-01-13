ALTER TABLE ONLY "public"."import_request" ALTER COLUMN "past_failures" SET DEFAULT '{"failures": []}'::jsonb;
