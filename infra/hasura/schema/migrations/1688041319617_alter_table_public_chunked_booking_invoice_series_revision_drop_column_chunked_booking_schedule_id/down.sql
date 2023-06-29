comment on column "public"."chunked_booking_invoice_series_revision"."chunked_booking_schedule_id" is E'Not referenced by any other table, just used to track the change history.';
alter table "public"."chunked_booking_invoice_series_revision" alter column "chunked_booking_schedule_id" drop not null;
alter table "public"."chunked_booking_invoice_series_revision" add column "chunked_booking_schedule_id" uuid;
