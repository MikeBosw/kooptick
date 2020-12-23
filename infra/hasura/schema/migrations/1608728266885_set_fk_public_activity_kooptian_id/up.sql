alter table "public"."activity"
           add constraint "activity_kooptian_id_fkey"
           foreign key ("kooptian_id")
           references "public"."kooptian"
           ("id") on update restrict on delete restrict;
