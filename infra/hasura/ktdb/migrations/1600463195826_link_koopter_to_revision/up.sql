
ALTER TABLE "public"."koopter_revision" ALTER COLUMN "id" DROP DEFAULT;

ALTER TABLE "public"."koopter_revision" ALTER COLUMN "created_ts" DROP DEFAULT;

alter table "public"."koopter_revision"
           add constraint "koopter_revision_id_fkey"
           foreign key ("id")
           references "public"."koopter"
           ("id") on update restrict on delete restrict;

alter table "public"."koopter_revision" add constraint "koopter_revision_revision_key" unique ("revision");
