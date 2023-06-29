alter table "public"."invoice_booking" add constraint "invoice_booking_invoice_series_id_booking_id_chunk_position_key" unique ("invoice_series_id", "booking_id", "chunk_position");
