alter table "public"."client_revision"
           add constraint "client_revision_kooptian_id_fkey"
           foreign key ("kooptian_id")
           references "public"."kooptian"
           ("id") on update restrict on delete restrict;
