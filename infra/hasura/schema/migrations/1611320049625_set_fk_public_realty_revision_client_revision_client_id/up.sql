alter table "public"."realty_revision"
           add constraint "realty_revision_client_revision_client_id_fkey"
           foreign key ("client_revision", "client_id")
           references "public"."client_revision"
           ("revision", "id") on update restrict on delete restrict;
