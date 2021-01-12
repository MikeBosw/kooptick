alter table "public"."client"
           add constraint "client_hostfully_id_fkey"
           foreign key ("hostfully_id")
           references "public"."hostfully_client"
           ("hostfully_id") on update restrict on delete restrict;
