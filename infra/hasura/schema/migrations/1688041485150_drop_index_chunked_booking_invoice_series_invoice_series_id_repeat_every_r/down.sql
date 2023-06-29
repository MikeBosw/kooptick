CREATE  INDEX "chunked_booking_invoice_series_invoice_series_id_repeat_every_r" on
  "public"."chunked_booking_invoice_series" using btree ("invoice_series_id", "repeat_every", "repeat_unit", "when_first_occurrence");
