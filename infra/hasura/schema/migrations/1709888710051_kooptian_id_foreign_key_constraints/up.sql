alter table booking add constraint "booking_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table booking_revision add constraint "booking_revision_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
-- alter table invoice add constraint "invoice_kooptian_id_fkey"
-- foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_revision add constraint "invoice_revision_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_no_revision add constraint "invoice_no_revision_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_activity add constraint "invoice_activity_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_activity_revision add constraint "invoice_activity_revision_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_booking add constraint "invoice_booking_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_booking_revision add constraint "invoice_booking_revision_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
alter table invoice_email add constraint "invoice_email_kooptian_id_fkey"
foreign key ("kooptian_id") references "kooptian" ("id") on update restrict on delete restrict;
