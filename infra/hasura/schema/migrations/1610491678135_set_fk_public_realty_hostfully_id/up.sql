alter table "public"."realty"
           add constraint "realty_hostfully_id_fkey"
           foreign key ("hostfully_id")
           references "public"."hostfully_realty"
           ("hostfully_id") on update restrict on delete restrict;
