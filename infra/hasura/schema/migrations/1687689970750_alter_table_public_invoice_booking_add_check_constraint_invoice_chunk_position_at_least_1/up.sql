alter table "public"."invoice_booking" add constraint "invoice_chunk_position_at_least_1" check (invoice_chunk_position > 0);
