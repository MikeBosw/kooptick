alter table "public"."booking"
  add constraint "booking_named_fees_blob_id_fkey"
  foreign key ("named_fees_blob_id")
  references "public"."raw_json"
  ("id") on update restrict on delete restrict;
