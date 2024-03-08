alter table "public"."invoice"
  add constraint "invoice_kooptian_id_fkey"
    foreign key ("kooptian_id")
      references "public"."kooptian"
        ("id") on update restrict on delete restrict;
