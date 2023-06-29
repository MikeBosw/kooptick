comment on column "public"."booking_invoice_schedule"."booking_id" is E'For chunked bookings. Displayed by the frontend so that the Kooptian can specify and review invoice frequency when splitting a long-term booking across multiple invoices.';
alter table "public"."booking_invoice_schedule"
  add constraint "booking_invoice_schedule_booking_id_fkey"
  foreign key (booking_id)
  references "public"."booking"
  (id) on update restrict on delete restrict;
alter table "public"."booking_invoice_schedule" alter column "booking_id" drop not null;
alter table "public"."booking_invoice_schedule" add column "booking_id" uuid;
