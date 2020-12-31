alter table "public"."realty"
           add constraint "realty_custom_client_id_fkey"
           foreign key ("custom_client_id")
           references "public"."client"
           ("id") on update restrict on delete restrict;
