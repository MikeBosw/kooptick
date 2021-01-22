alter table "public"."client_revision"
           add constraint "client_revision_hostfully_id_fkey"
           foreign key ("hostfully_id")
           references "public"."hostfully_client"
           ("hostfully_id") on update restrict on delete restrict;
