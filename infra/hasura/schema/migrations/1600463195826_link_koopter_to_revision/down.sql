
alter table "public"."koopter_revision" drop constraint "koopter_revision_revision_key";

alter table "public"."koopter_revision" drop constraint "koopter_revision_id_fkey";

ALTER TABLE ONLY "public"."koopter_revision" ALTER COLUMN "created_ts" SET DEFAULT now();

ALTER TABLE ONLY "public"."koopter_revision" ALTER COLUMN "id" SET DEFAULT uuid_generate_v4();
