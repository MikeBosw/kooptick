alter table "public"."kooptian"
           add constraint "kooptian_username_fkey"
           foreign key ("username")
           references "public"."kooptian"
           ("username") on update restrict on delete restrict;
