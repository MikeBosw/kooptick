alter table "public"."booking"
           add constraint "booking_realty_revision_realty_id_fkey"
           foreign key ("realty_revision", "realty_id")
           references "public"."realty_revision"
           ("revision", "id") on update restrict on delete restrict;
