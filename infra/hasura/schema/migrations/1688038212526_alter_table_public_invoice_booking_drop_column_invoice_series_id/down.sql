comment on column "public"."invoice_booking"."invoice_series_id" is E'the booking(s) that an invoice has included';
alter table "public"."invoice_booking"
  add constraint "invoice_booking_invoice_series_id_invoice_id_fkey"
  foreign key (invoice_id, invoice_series_id)
  references "public"."invoice"
  (id, invoice_series_id) on update restrict on delete restrict;
alter table "public"."invoice_booking"
  add constraint "invoice_booking_invoice_series_id_fkey"
  foreign key (invoice_series_id)
  references "public"."invoice_series"
  (id) on update restrict on delete restrict;
alter table "public"."invoice_booking" alter column "invoice_series_id" drop not null;
alter table "public"."invoice_booking" add column "invoice_series_id" uuid;
