alter table "public"."invoice_booking" drop constraint "chunk_position__at_least_1";
alter table "public"."invoice_booking" add constraint "invoice_chunk_position_at_least_1" check (CHECK (chunk_position > 0));
