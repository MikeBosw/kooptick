alter table "public"."booking_revision"
  add constraint "booking_revision_named_fees_blob_id_fkey"
  foreign key ("named_fees_blob_id")
  references "public"."raw_json"
  ("id") on update restrict on delete restrict;
