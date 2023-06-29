comment on column "public"."chunked_booking_invoice_series_revision"."repeat_every" is E'Not referenced by any other table, just used to track the change history.';
alter table "public"."chunked_booking_invoice_series_revision" alter column "repeat_every" drop not null;
alter table "public"."chunked_booking_invoice_series_revision" add column "repeat_every" text;
