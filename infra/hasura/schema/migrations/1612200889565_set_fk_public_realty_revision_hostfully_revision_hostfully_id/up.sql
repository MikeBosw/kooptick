alter table "public"."realty_revision"
           add constraint "realty_revision_hostfully_revision_hostfully_id_fkey"
           foreign key ("hostfully_revision", "hostfully_id")
           references "public"."hostfully_realty_revision"
           ("revision", "hostfully_id") on update restrict on delete restrict;
