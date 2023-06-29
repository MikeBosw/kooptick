CREATE UNIQUE INDEX booking_invoice_series__unique_active_booking ON booking_invoice_series(booking_id) where (active);
